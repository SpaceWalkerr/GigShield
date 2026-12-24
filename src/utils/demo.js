import planDetails from "../data/planDetails.json";
import userProfile from "../data/userProfile.json";
import { calculateWeeklyPremium } from "./pricing";
import { saveSession } from "./session";

/** Everything a run through the demo leaves behind on this device. */
const demoTraces = [
  "gigshieldLatestPayoutReceipt",
  "gigshieldPayoutHistory",
  "gigshieldTriggerCache",
  "gigshieldTriggerAudit",
  "gigshieldPredictiveAssessments",
  "gigshieldPayoutAttemptLog",
  "gigshieldNotificationHistory",
];

export function buildDemoSession() {
  const plan = planDetails.find((entry) => entry.id === "standard") ?? planDetails[0];
  const premium = calculateWeeklyPremium({ basePremium: plan.weeklyPremium, platformCount: 2, riskLevel: "Medium" });
  return {
    isAuthenticated: true,
    mode: "demo",
    role: "worker",
    name: userProfile.name,
    email: "demo@gigshield.app",
    city: userProfile.city,
    workerId: "demo-worker",
    platforms: ["Zomato", "Swiggy"],
    selectedPlanId: plan.id,
    riskLevel: "Medium",
    calculatedWeeklyPremium: premium.adjustedPremium,
    premiumBreakdown: premium,
    premiumHistory: [],
    signedInAt: new Date().toISOString(),
  };
}

/** Back to a clean start: the demo rider, no payouts, no waiting between checks. */
export function resetDemo() {
  demoTraces.forEach((key) => localStorage.removeItem(key));
  const session = buildDemoSession();
  saveSession(session);
  return session;
}
