import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import fraudScores from "../../data/fraudScores.json";
import planDetails from "../../data/planDetails.json";
import triggerEvents from "../../data/triggerEvents.json";
import userProfile from "../../data/userProfile.json";
import { fetchLatestAutomationAssessmentFromBackend } from "../../services/backend/automationAssessmentService";
import { fetchWorkerClaimAlerts } from "../../services/backend/claimStatusService";
import { fetchDashboardMetrics } from "../../services/backend/dashboardMetricsService";
import { saveIncomeRadarSnapshot } from "../../services/backend/incomeRadarService";
import { fetchOperationsInsights } from "../../services/backend/operationsInsightsService";
import { getRiskLevelFromScore } from "../../utils/fraud";
import { buildIncomeRadar } from "../../utils/incomeRadar";
import { getCompositeDisruptionSignals } from "../../utils/integrations";
import { readLinkedApps } from "../../utils/linkedApps";
import { getDailyPayoutCap, getPayoutForTrigger } from "../../utils/payout";
import { createPayoutReceipt, getPayoutHistory, getPayoutReceipt, hydratePayoutHistory, savePayoutReceipt } from "../../utils/payoutReceipt";
import { getPlanOptimizerRecommendation } from "../../utils/planOptimizer";
import {
  buildPredictiveAssessment,
  createPredictivePolicyConfig,
  deriveLiveSignalsFromComposite,
  getLatestPredictiveAssessment,
  getPredictiveAssessments,
  getPredictivePolicySavedAt,
  hydratePredictiveAssessments,
  loadPredictivePolicyConfig,
  savePredictiveAssessment,
  savePredictivePolicyConfig,
} from "../../utils/predictiveSafetyNet";
import { calculateWeeklyPremium, higherRisk } from "../../utils/pricing";
import { saveSession } from "../../utils/session";
import { appendTriggerAuditEvent, evaluateTriggerRules, getTriggerConfidenceScore, hydrateTriggerAuditEvents } from "../../utils/triggerEngine";

const selectedPlanStorageKey = "gigshieldSelectedPlanId";
const backendPersistenceEnabled = import.meta.env.VITE_ENABLE_BACKEND_PERSISTENCE === "true";
const riskKeys = ["Low", "Medium", "High"];

const policyBaseline = createPredictivePolicyConfig({
  riskThreshold: { Low: 0.72, Medium: 0.79, High: 0.87 },
  advanceRatioByRisk: { Low: 0.35, Medium: 0.27, High: 0.2 },
});

export const policyPresets = {
  conservative: { riskThreshold: { Low: 82, Medium: 88, High: 93 }, advanceRatioByRisk: { Low: 20, Medium: 14, High: 10 } },
  balanced: { riskThreshold: { Low: 72, Medium: 79, High: 87 }, advanceRatioByRisk: { Low: 35, Medium: 27, High: 20 } },
  aggressive: { riskThreshold: { Low: 64, Medium: 71, High: 80 }, advanceRatioByRisk: { Low: 45, Medium: 35, High: 25 } },
};

function scale(values, by) {
  return Object.fromEntries(riskKeys.map((key) => [key, by(Number(values[key] || 0))]));
}

const toPercentDraft = (config) => ({
  riskThreshold: scale(config.riskThreshold, (v) => Math.round(v * 100)),
  advanceRatioByRisk: scale(config.advanceRatioByRisk, (v) => Math.round(v * 100)),
});

const toConfig = (draft, current) =>
  createPredictivePolicyConfig({
    riskPenalty: current.riskPenalty,
    riskThreshold: scale(draft.riskThreshold, (v) => v / 100),
    advanceRatioByRisk: scale(draft.advanceRatioByRisk, (v) => v / 100),
  });

const isPaid = (item) => item.status === "paid" || item.status === "capped";

/** The last seven days, oldest first, with what stopped work and what was paid. */
function buildWeek(history) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return { key: date.toDateString(), date, events: 0, paid: 0, triggerId: "", isToday: index === 6 };
  });
  history.forEach((item) => {
    const day = days.find((entry) => entry.key === new Date(item.createdAt || Date.now()).toDateString());
    if (!day) return;
    day.events += 1;
    if (isPaid(item)) {
      day.paid += Number(item.payoutAmount || 0);
      day.triggerId = day.triggerId || item.triggerId;
    }
  });
  return days;
}

const paidToday = (history) => {
  const today = new Date().toDateString();
  return history.reduce((sum, item) => (isPaid(item) && new Date(item.createdAt || 0).toDateString() === today ? sum + Number(item.payoutAmount || 0) : sum), 0);
};

export function useDashboard({ session, setSession }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const city = session?.city || "New Delhi";

  const [apps, setApps] = useState(() => readLinkedApps(session));
  const [persona, setPersona] = useState("normal");
  const [history, setHistory] = useState(getPayoutHistory);
  const [outcome, setOutcome] = useState(null);
  const [busyTrigger, setBusyTrigger] = useState("");
  const [forecasts, setForecasts] = useState(() => getPredictiveAssessments({ limit: 3 }));
  const [latestForecast, setLatestForecast] = useState(getLatestPredictiveAssessment);
  const [policy, setPolicy] = useState(() => loadPredictivePolicyConfig(policyBaseline));
  const [policyDraft, setPolicyDraft] = useState(() => toPercentDraft(loadPredictivePolicyConfig(policyBaseline)));
  const [policySavedAt, setPolicySavedAt] = useState(getPredictivePolicySavedAt);
  const [syncStatus, setSyncStatus] = useState(backendPersistenceEnabled ? "waiting" : "local-only");
  const [metrics, setMetrics] = useState(null);
  const [disruptions, setDisruptions] = useState([]);
  const [claims, setClaims] = useState([]);
  const [assessment, setAssessment] = useState(null);

  const planId = searchParams.get("plan") || session?.selectedPlanId || localStorage.getItem(selectedPlanStorageKey) || userProfile.selectedPlanId;
  const plan = planDetails.find((entry) => entry.id === planId) ?? planDetails[0];
  const riskLevel = getRiskLevelFromScore((fraudScores[persona] ?? fraudScores.normal).score);
  // The price agreed at sign-up, unless the checks now see a higher risk
  const priceRisk = higherRisk(session?.riskLevel, riskLevel);
  const price = calculateWeeklyPremium({ basePremium: plan.weeklyPremium, platformCount: apps.length, riskLevel: priceRisk });
  const dailyCap = getDailyPayoutCap(plan.id);

  const week = useMemo(() => buildWeek(history), [history]);
  const paidTodayAmount = metrics?.supportToday ?? paidToday(history);
  const paidThisWeek = metrics?.supportThisWeek || week.reduce((sum, day) => sum + day.paid, 0);
  const lastPayout = history.find((item) => isPaid(item)) || null;
  const receipt = getPayoutReceipt();
  const waitingPayout = receipt && isPaid(receipt) && ["pending-verification", "verified", "processing"].includes(receipt.lifecycleStatus) ? receipt : null;

  // ---- fill in from the account service, when it is switched on
  useEffect(() => {
    let alive = true;
    const keep = (apply) => (value) => {
      if (alive && value && (!Array.isArray(value) || value.length > 0)) apply(value);
    };
    hydratePredictiveAssessments({ workerId: session?.workerId, limit: 10 }).then(
      keep((items) => {
        setLatestForecast(items[0]);
        setForecasts(items.slice(0, 3));
      }),
    );
    fetchLatestAutomationAssessmentFromBackend().then(keep(setAssessment));
    fetchWorkerClaimAlerts({ limit: 6 }).then(keep(setClaims));
    hydratePayoutHistory({ limit: 100 }).then(keep(setHistory));
    return () => {
      alive = false;
    };
  }, [session?.workerId]);

  useEffect(() => {
    let alive = true;
    void hydrateTriggerAuditEvents({ city, limit: 25 });
    fetchDashboardMetrics({ city }).then((value) => alive && value && setMetrics(value));
    fetchOperationsInsights({ city }).then((value) => alive && value && setDisruptions(value.recentDisruptions || []));
    return () => {
      alive = false;
    };
  }, [city, session?.workerId]);

  const radar = useMemo(
    () => buildIncomeRadar({ city, riskLevel, platformCount: apps.length, predictiveSummary: latestForecast }),
    [city, riskLevel, apps.length, latestForecast],
  );

  useEffect(() => {
    if (!backendPersistenceEnabled || !session?.workerId) return;
    saveIncomeRadarSnapshot(radar, { city, workerId: session.workerId }).then((result) => {
      if (!result?.ok) console.warn("[IncomeRadar] Backend snapshot save failed");
    });
  }, [radar, city, session?.workerId]);

  const optimizer = useMemo(
    () => getPlanOptimizerRecommendation({ selectedPlan: plan, selectedPlatforms: apps, riskLevel: priceRisk, payoutHistory: history.slice(0, 50), plans: planDetails }),
    [plan, apps, priceRisk, history],
  );

  // ---- actions
  const toggleApp = useCallback(
    (name) => {
      const next = apps.includes(name) ? apps.filter((app) => app !== name) : [...apps, name];
      setApps(next);
      const updated = { ...session, platforms: next };
      saveSession(updated);
      setSession?.(updated);
    },
    [apps, session, setSession],
  );

  const runForecast = async (triggerId) => {
    setBusyTrigger(triggerId);
    const compositeSignals = await getCompositeDisruptionSignals({ city, platforms: apps });
    const forecast = buildPredictiveAssessment({
      triggerEvents,
      triggerId,
      planId: plan.id,
      riskLevel,
      paidTodayAmount,
      liveSignals: deriveLiveSignalsFromComposite({ triggerId, compositeSignals }),
      policyConfig: policy,
    });
    const saved = await savePredictiveAssessment(forecast, { workerId: session?.workerId, city });
    setSyncStatus(!backendPersistenceEnabled ? "local-only" : saved?.ok && saved?.backend ? "synced" : "fallback");
    setLatestForecast(forecast);
    setForecasts(getPredictiveAssessments({ limit: 3 }));
    setOutcome({ triggerId, ...forecast });
    setBusyTrigger("");
  };

  const runCheck = (triggerId) => {
    const now = new Date();
    const rules = evaluateTriggerRules({ triggerId, now });
    if (rules.cooldownBlocked || rules.dedupBlocked) {
      setOutcome({
        triggerId,
        status: rules.cooldownBlocked ? "blocked-cooldown" : "blocked-dedup",
        waitSeconds: rules.cooldownBlocked ? rules.cooldownRemainingSec : rules.dedupRemainingSec,
      });
      return;
    }

    const confidence = getTriggerConfidenceScore({ triggerId, personaRiskLevel: riskLevel });
    const matchPct = Math.round(confidence.score * 100);
    const result = getPayoutForTrigger(triggerEvents, triggerId, plan.id, { coverageHours: plan.coverageHours, paidTodayAmount, atTime: now });

    const next = createPayoutReceipt({
      createdAt: now.toISOString(),
      status: result.status,
      reason: result.reason,
      triggerId,
      triggerLabel: triggerEvents.find((event) => event.id === triggerId)?.label ?? triggerId,
      planId: plan.id,
      planName: plan.name,
      payoutAmount: result.payoutAmount,
      basePayout: result.basePayout,
      dailyCap: result.dailyCap,
      remainingCap: result.remainingCap,
      isCoveredNow: result.isCoveredNow,
      coverageHours: plan.coverageHours,
      riskLevel,
      triggerConfidenceScore: matchPct,
    });
    savePayoutReceipt(next);
    appendTriggerAuditEvent(
      { id: next?.payoutId || `${now.getTime()}`, createdAt: now.toISOString(), triggerId, decision: result.status, reason: result.reason, payoutAmount: result.payoutAmount, confidence: matchPct },
      { city, source: "dashboard_simulation" },
    );

    setHistory(getPayoutHistory());
    setMetrics((current) => (current ? { ...current, supportToday: (current.supportToday || 0) + result.payoutAmount } : current));
    setOutcome({ triggerId, matchPct, ...result });
    if (result.payoutAmount > 0 && isPaid(result)) navigate("/payout");
  };

  const policyControls = {
    draft: policyDraft,
    savedAt: policySavedAt,
    change: (section, risk, value) =>
      setPolicyDraft((current) => ({ ...current, [section]: { ...current[section], [risk]: Number.isFinite(Number(value)) ? Number(value) : 0 } })),
    preset: (key) => setPolicyDraft({ riskThreshold: { ...policyPresets[key].riskThreshold }, advanceRatioByRisk: { ...policyPresets[key].advanceRatioByRisk } }),
    save: (config) => {
      const saved = savePredictivePolicyConfig(config ?? toConfig(policyDraft, policy));
      setPolicy(saved);
      setPolicyDraft(toPercentDraft(saved));
      setPolicySavedAt(getPredictivePolicySavedAt());
    },
    reset: () => policyControls.save(policyBaseline),
  };

  return {
    city,
    plan,
    price,
    riskLevel,
    dailyCap,
    apps,
    toggleApp,
    persona,
    setPersona,
    history,
    week,
    paidTodayAmount,
    paidThisWeek,
    lastPayout,
    waitingPayout,
    outcome,
    busyTrigger,
    runForecast,
    runCheck,
    forecasts,
    latestForecast,
    radar,
    optimizer,
    claims,
    disruptions,
    assessment,
    metrics,
    syncStatus,
    policyControls,
  };
}
