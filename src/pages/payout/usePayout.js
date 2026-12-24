import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gestureByKey, holdMs, pickGesture } from "../../components/selfie/gestures";
import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { fetchLatestOpenPayoutCandidateFromBackend } from "../../services/backend/payoutService";
import { formatCurrency } from "../../utils/format";
import { pushNotification } from "../../utils/notifications";
import { trackEvent } from "../../utils/observability";
import { runPayoutSecurityChecks } from "../../utils/payoutSecurity";
import {
  clearPayoutReceipt,
  createPayoutReceipt,
  getFailureReasonLabel,
  getPayoutReceipt,
  payoutFailureReasonCodes,
  savePayoutReceipt,
  transitionPayoutLifecycle,
} from "../../utils/payoutReceipt";
import { getAuthToken } from "../../utils/session";

const maxRetries = 3;
const fresh = { status: "idle", gesture: "", gestureKey: "", issuedAt: "", verifiedAt: "", evidence: null };

function strictTokens() {
  const stored = localStorage.getItem("gigshieldStrictTokenEnforced");
  if (stored === "true" || stored === "false") return stored === "true";
  return import.meta.env.VITE_STRICT_TOKEN_ENFORCEMENT === "true";
}

function passedCheck(evidence) {
  return Boolean(evidence?.gestureKey) && Number(evidence?.handHoldMs || 0) >= holdMs;
}

const isPayable = (receipt) => (receipt?.status === "paid" || receipt?.status === "capped") && Number(receipt?.payoutAmount || 0) > 0;

/**
 * One payout from approval to paid.
 *
 * view: none, blocked, failed, verify, ready, sending or done
 */
export function usePayout({ workerId, city }) {
  const t = useT();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(getPayoutReceipt);
  const [verification, setVerification] = useState(() => {
    const saved = getPayoutReceipt();
    const verified = saved?.lifecycleStatus === "verified" || saved?.lifecycleStatus === "processing";
    return verified ? { ...fresh, status: "verified", verifiedAt: saved.lifecycleUpdatedAt || "", evidence: saved.receivedWithVerification || null } : fresh;
  });
  const [sending, setSending] = useState(false);
  const timer = useRef(0);
  const say = useRef(t);

  useEffect(() => {
    say.current = t;
  }, [t]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const keep = (next) => {
    savePayoutReceipt(next);
    setReceipt(next);
    return next;
  };

  // A payout may have been started for this rider on the server
  useEffect(() => {
    let alive = true;
    fetchLatestOpenPayoutCandidateFromBackend().then((candidate) => {
      if (!alive || !candidate?.payoutId) return;
      const local = getPayoutReceipt();
      const localAt = new Date(local?.lifecycleUpdatedAt || local?.createdAt || 0).getTime();
      const remoteAt = new Date(candidate.lifecycleUpdatedAt || candidate.createdAt || 0).getTime();
      if (local?.payoutId === candidate.payoutId && localAt >= remoteAt) return;

      const next = candidate.lifecycleStatus || candidate.createdAt ? candidate : createPayoutReceipt(candidate);
      savePayoutReceipt(next);
      setReceipt(next);
      if (next.lifecycleStatus === "verified") {
        setVerification({ ...fresh, status: "verified", verifiedAt: next.lifecycleUpdatedAt || "", evidence: next.receivedWithVerification || null });
      }
      const words = say.current;
      pushNotification({
        type: "info",
        category: "payouts",
        title: words("A payout is ready for you", "आपके लिए भुगतान तैयार है", "Aapke liye payout taiyaar hai"),
        message: words(
          `Do the selfie check to get ${formatCurrency(next.payoutAmount || 0)}.`,
          `${formatCurrency(next.payoutAmount || 0)} पाने के लिए सेल्फी जांच करें।`,
          `${formatCurrency(next.payoutAmount || 0)} paane ke liye selfie check karo.`,
        ),
      });
    });
    return () => {
      alive = false;
    };
  }, [workerId]);

  const evidence = verification.evidence || receipt?.receivedWithVerification || null;
  const ready = verification.status === "verified" && passedCheck(evidence);
  const view = !receipt
    ? "none"
    : receipt.receivedAt
      ? "done"
      : !isPayable(receipt)
        ? "blocked"
        : sending
          ? "sending"
          : receipt.lifecycleStatus === "failed"
            ? "failed"
            : ready
              ? "ready"
              : "verify";

  /** A new sign to copy. Passing the current one makes sure it changes. */
  const begin = useCallback((previousKey) => {
    const gesture = pickGesture(previousKey);
    setVerification({ ...fresh, status: "pending", gesture: gestureByKey[gesture.key].name[0], gestureKey: gesture.key, issuedAt: new Date().toISOString() });
  }, []);

  const approve = (nextEvidence) => {
    const verifiedAt = new Date().toISOString();
    setVerification((current) => ({ ...current, status: "verified", verifiedAt, evidence: nextEvidence ?? null }));
    if (receipt?.lifecycleStatus === "pending-verification") {
      keep(transitionPayoutLifecycle(receipt, "verified", "Selfie verification passed", { verifiedAt, receivedWithVerification: nextEvidence ?? null }));
    }
  };

  const reset = () => {
    setVerification(fresh);
    if (receipt && ["verified", "processing"].includes(receipt.lifecycleStatus) && !receipt.receivedAt) {
      keep(transitionPayoutLifecycle(receipt, "pending-verification", "Verification reset by user", { verifiedAt: "" }));
    }
  };

  const fail = (code, note, extra = {}) => {
    keep(transitionPayoutLifecycle(receipt, "failed", note, { failureReasonCode: code, failureReason: getFailureReasonLabel(code), ...extra }));
    trackEvent("payout_failed", { payoutId: receipt.payoutId, reasonCode: code });
  };

  const receive = () => {
    if (!ready || sending || !isPayable(receipt) || receipt.receivedAt) return;

    if (strictTokens() && !getAuthToken()) {
      fail(payoutFailureReasonCodes.AUTH_TOKEN_REQUIRED, "Payout request blocked: missing auth token");
      return;
    }

    const securityCheck = runPayoutSecurityChecks({ evidence, workerCity: city, strictVerification: true });
    if (!securityCheck.ok) {
      fail(securityCheck.reasonCode, `Security check failed: ${securityCheck.reason}`, { failureReason: securityCheck.reason, securityCheck });
      return;
    }

    const onItsWay = keep(transitionPayoutLifecycle(receipt, "processing", "Payout request submitted for settlement", { securityCheck }));
    setSending(true);
    timer.current = window.setTimeout(() => {
      const settled = transitionPayoutLifecycle(onItsWay, "settled", "Payout settled successfully", {
        receivedAt: new Date().toISOString(),
        receivedWithVerification: evidence,
        failureReason: "",
      });
      savePayoutReceipt(settled);
      const cause = triggerCopy[settled.triggerId];
      pushNotification({
        type: "success",
        category: "payouts",
        quiet: true,
        title: t(`${formatCurrency(settled.payoutAmount)} paid`, `${formatCurrency(settled.payoutAmount)} मिले`, `${formatCurrency(settled.payoutAmount)} mil gaye`),
        message: cause ? t(...cause.name) : settled.triggerLabel,
      });
      trackEvent("payout_settled", { payoutId: settled.payoutId, amount: settled.payoutAmount });
      navigate("/payout-received");
    }, 1400);
  };

  const retriesLeft = Math.max(0, maxRetries - Number(receipt?.retryCount || 0));
  const retry = () => {
    if (!receipt || retriesLeft === 0) return;
    const retryCount = Number(receipt.retryCount || 0) + 1;
    keep(transitionPayoutLifecycle(receipt, "pending-verification", `Retry attempt ${retryCount}`, { retryCount, failureReasonCode: "", failureReason: "", receivedAt: "" }));
    setVerification(fresh);
  };

  const clear = () => {
    clearPayoutReceipt();
    setReceipt(null);
    setVerification(fresh);
  };

  return { receipt, verification, view, begin, approve, reset, receive, retry, retriesLeft, clear };
}
