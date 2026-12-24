import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useT } from "../../hooks/useT";
import { fetchOperationsInsights } from "../../services/backend/operationsInsightsService";
import { runSignalIngestionSweep } from "../../services/backend/signalIngestionService";
import { appendOverrideLog, getOverrideLogs } from "../../utils/adminOps";
import { pushNotification } from "../../utils/notifications";
import { getTrackedEvents } from "../../utils/observability";
import { getPayoutHistory, hydratePayoutHistory, savePayoutReceipt, transitionPayoutLifecycle } from "../../utils/payoutReceipt";
import { fetchPhase3OpsSnapshot } from "../../utils/phase3Analytics";
import { fetchModerationActions, persistAnomalyEvents, saveModerationAction } from "../../utils/phase3Persistence";
import { getTriggerAuditEvents, hydrateTriggerAuditEvents } from "../../utils/triggerEngine";

const sweepEveryMs = 120000;
const noSweep = { status: "idle", scannedAt: "", syncedCount: 0, expiredCount: 0, claimsCount: 0, claims: [], payoutsCount: 0, payouts: [], scans: [], error: "" };

const average = (values) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);
const secondsBetween = (from, to) => Math.round((new Date(to || 0).getTime() - new Date(from || 0).getTime()) / 1000);

/** Rates and timings worked out from the payout records on hand. */
function measure(history) {
  const failed = history.filter((item) => item.lifecycleStatus === "failed");
  const settled = history.filter((item) => item.lifecycleStatus === "settled");
  const wronglyStopped = failed.filter((item) => item.retryCount > 0 && item.lifecycleTimeline?.some((step) => step.status === "settled"));

  const whole = settled.filter((item) => item.createdAt && item.receivedAt).map((item) => secondsBetween(item.createdAt, item.receivedAt));
  const selfie = [];
  const sending = [];
  history.forEach((item) => {
    const at = (status) => (Array.isArray(item.lifecycleTimeline) ? item.lifecycleTimeline : []).find((step) => step.status === status)?.at;
    if (at("pending-verification") && at("verified")) selfie.push(secondsBetween(at("pending-verification"), at("verified")));
    if (at("processing") && at("settled")) sending.push(secondsBetween(at("processing"), at("settled")));
  });
  const real = (values) => average(values.filter((value) => value >= 0));

  const risk = history.reduce((sum, item) => ({ ...sum, [item.riskLevel || "Unknown"]: (sum[item.riskLevel || "Unknown"] || 0) + 1 }), {});
  return {
    total: history.length,
    paid: settled.length,
    stopped: failed.length,
    wrongPct: failed.length ? Math.round((wronglyStopped.length / failed.length) * 100) : 0,
    wholeSec: real(whole),
    selfieSec: real(selfie),
    sendingSec: real(sending),
    risk,
  };
}

/** Anything a person still has to decide on. Once decided, it leaves the queue. */
const needsPerson = (item) => !item.manualOverride && item.lifecycleStatus === "failed";

export function useOperations({ session }) {
  const t = useT();
  const city = session?.city;
  const workerId = session?.workerId;
  const [history, setHistory] = useState(getPayoutHistory);
  const [decisions, setDecisions] = useState(getOverrideLogs);
  const [audit, setAudit] = useState(getTriggerAuditEvents);
  const [snapshot, setSnapshot] = useState({ trustMetrics: null, anomalyAlerts: [], moderationQueue: [] });
  const [handled, setHandled] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [insights, setInsights] = useState({ stops: [], scans: [] });
  const [sweep, setSweep] = useState(noSweep);
  const [auto, setAuto] = useState(true);
  const words = useRef(t);

  useEffect(() => {
    words.current = t;
  }, [t]);

  const loadInsights = useCallback(async () => {
    const next = await fetchOperationsInsights({ city });
    if (next) setInsights({ stops: next.recentDisruptions || [], scans: next.recentAutomationScans || [] });
  }, [city]);

  useEffect(() => {
    let alive = true;
    const set = (apply) => (value) => {
      if (alive && value) apply(value);
    };
    hydratePayoutHistory({ limit: 200 }).then(set(setHistory));
    hydrateTriggerAuditEvents({ city, limit: 100 }).then(set(setAudit));
    fetchModerationActions({ limit: 20 }).then(set(setReviews));
    fetchOperationsInsights({ city }).then(set((next) => setInsights({ stops: next.recentDisruptions || [], scans: next.recentAutomationScans || [] })));
    return () => {
      alive = false;
    };
  }, [city, workerId]);

  useEffect(() => {
    let alive = true;
    fetchPhase3OpsSnapshot().then((next) => {
      if (!alive) return;
      setSnapshot(next);
      void persistAnomalyEvents(next.anomalyAlerts, { workerId });
    });
    return () => {
      alive = false;
    };
  }, [history.length, workerId]);

  const queue = useMemo(() => history.filter(needsPerson), [history]);
  const teams = snapshot.moderationQueue.filter((item) => !handled.includes(item.id));
  const stats = useMemo(() => measure(history), [history]);

  /** An approval pays what the plan would have paid, even when a rule had cut it to zero. */
  const amountFor = (item) => Number(item.payoutAmount || item.basePayout || 0);

  const decide = (item, decision) => {
    const at = new Date().toISOString();
    const approved = decision === "approve";
    savePayoutReceipt(
      transitionPayoutLifecycle(item, approved ? "settled" : "failed", `Admin ${decision} override`, {
        manualOverride: { decision, at },
        payoutAmount: approved ? amountFor(item) : item.payoutAmount,
        receivedAt: approved ? at : item.receivedAt || "",
      }),
    );
    appendOverrideLog({ payoutId: item.payoutId, decision, reasonCode: item.failureReasonCode || "MANUAL_OVERRIDE", details: item.failureReason || item.reason || "" });
    setHistory(getPayoutHistory());
    setDecisions(getOverrideLogs());
  };

  const reviewTeam = async (item, decision) => {
    setHandled((current) => [...current, item.id]);
    const result = await saveModerationAction(
      { targetWorkerId: item.workerId, actionType: "team-cluster-review", decision, reason: item.reason, payload: item },
      { actorWorkerId: workerId },
    );
    if (result?.action) setReviews((current) => [result.action, ...current].slice(0, 20));
  };

  const runSweep = useCallback(
    async (byHand = true) => {
      setSweep((current) => ({ ...current, status: "running", error: "" }));
      try {
        const result = await runSignalIngestionSweep();
        const next = {
          status: "done",
          scannedAt: result.scannedAt,
          syncedCount: result.syncedCount || 0,
          expiredCount: result.expiredCount || 0,
          claimsCount: result.generatedClaimsCount || 0,
          claims: result.generatedClaims || [],
          payoutsCount: result.generatedPayoutsCount || 0,
          payouts: result.generatedPayouts || [],
          scans: result.scans || [],
          error: "",
        };
        setSweep(next);
        if (byHand || next.claimsCount || next.payoutsCount) {
          const say = words.current;
          const stopped = next.scans.filter((scan) => String(scan.riskLevel).toLowerCase() === "high").length;
          pushNotification({
            type: "info",
            category: "alerts",
            title: say("Sweep finished", "जांच पूरी हुई", "Sweep poora hua"),
            message: next.claimsCount || next.payoutsCount
              ? say(
                  `${next.scans.length} cities checked, ${next.claimsCount} claims and ${next.payoutsCount} payouts started.`,
                  `${next.scans.length} शहर जांचे, ${next.claimsCount} क्लेम और ${next.payoutsCount} भुगतान शुरू हुए।`,
                  `${next.scans.length} shehar check hue, ${next.claimsCount} claims aur ${next.payoutsCount} payouts shuru hue.`,
                )
              : say(
                  `${next.scans.length} cities checked. Work has stopped in ${stopped}.`,
                  `${next.scans.length} शहर जांचे। ${stopped} में काम रुका है।`,
                  `${next.scans.length} shehar check hue. ${stopped} mein kaam ruka hai.`,
                ),
          });
        }
        void loadInsights();
      } catch (error) {
        setSweep((current) => ({ ...current, status: "error", error: error?.message || "failed" }));
      }
    },
    [loadInsights],
  );

  useEffect(() => {
    if (!auto) return undefined;
    const id = window.setInterval(() => void runSweep(false), sweepEveryMs);
    return () => window.clearInterval(id);
  }, [auto, runSweep]);

  return {
    history,
    queue,
    teams,
    alerts: snapshot.anomalyAlerts,
    stats,
    amountFor,
    decide,
    reviewTeam,
    sweep,
    runSweep,
    auto,
    setAuto,
    insights,
    decisions,
    reviews,
    audit,
    eventCount: getTrackedEvents().length,
  };
}
