import { useCallback, useEffect, useState } from "react";
import { syncOnboardingToBackend } from "../services/backend/onboardingService";
import { appsFromSignup } from "../utils/linkedApps";
import { getPersonaRiskProfile } from "../utils/onboardingProfile";
import { getSession, saveSession } from "../utils/session";

/** Four steps, one per corner of the tarp. Step 5 is the finished cover. */
export const TOTAL_STEPS = 4;
const selectedPlanStorageKey = "gigshieldSelectedPlanId";
const draftStorageKey = "gigshieldSignupDraft";

const emptyForm = {
  phone: "",
  fullName: "",
  city: "",
  age: "",
  workPattern: "peak_hours",
  weeklyEarningsBand: "6000_10000",
  platform: "",
  riderId: "",
  vehicleType: "",
  riderProof: null,
  riderProofPreview: null,
  preferredZones: [],
  coverageTriggers: [],
  selectedPlanId: "standard",
};

/* Riders leave the page to look up their rider ID, so what they typed has to
   survive. It lives in this tab only, and never includes the picture. */
function readDraft() {
  try {
    return JSON.parse(window.sessionStorage.getItem(draftStorageKey)) || null;
  } catch {
    return null;
  }
}

function writeDraft(draft) {
  try {
    if (draft) window.sessionStorage.setItem(draftStorageKey, JSON.stringify(draft));
    else window.sessionStorage.removeItem(draftStorageKey);
  } catch {
    // private windows can refuse storage; the form still works
  }
}

export function useVerificationFlow({ initial = {}, onSession } = {}) {
  const [{ step, formData }, setState] = useState(() => {
    const draft = readDraft();
    return {
      step: Math.min(draft?.step ?? 1, TOTAL_STEPS),
      formData: { ...emptyForm, ...draft?.formData, ...initial },
    };
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (step > TOTAL_STEPS) {
      writeDraft(null);
      return;
    }
    const { riderProof: _file, riderProofPreview: _preview, ...safe } = formData;
    writeDraft({ step, formData: safe });
  }, [step, formData]);

  const goToStep = useCallback((next) => {
    setState((current) => ({ ...current, step: typeof next === "function" ? next(current.step) : next }));
  }, []);

  const updateField = useCallback((field, value) => {
    setState((current) => ({ ...current, formData: { ...current.formData, [field]: value } }));
  }, []);

  const nextStep = useCallback(() => goToStep((s) => Math.min(s + 1, TOTAL_STEPS)), [goToStep]);
  const prevStep = useCallback(() => goToStep((s) => Math.max(s - 1, 1)), [goToStep]);

  const completeFlow = useCallback(async () => {
    setIsLoading(true);
    if (formData.selectedPlanId) {
      localStorage.setItem(selectedPlanStorageKey, formData.selectedPlanId);
    }
    const result = await syncOnboardingToBackend(formData);
    const current = getSession();
    // The dashboard charges the price agreed here, so it needs the same risk level
    const { riskLevel } = getPersonaRiskProfile(formData);
    if (result?.backend) {
      if (current) saveSession({ ...current, riskLevel });
    } else if (current) {
      // No account service: keep the new cover on this phone so the dashboard shows it
      saveSession({
        ...current,
        name: formData.fullName.trim() || current.name,
        city: formData.city.trim() || current.city,
        workerId: formData.riderId.trim() || current.workerId,
        selectedPlanId: formData.selectedPlanId,
        coverageTriggers: formData.coverageTriggers,
        preferredZones: formData.preferredZones,
        workPattern: formData.workPattern,
        weeklyEarningsBand: formData.weeklyEarningsBand,
        platforms: appsFromSignup(formData.platform),
        riskLevel,
        mode: "signup",
      });
    }
    onSession?.(getSession());
    setIsLoading(false);
    goToStep(TOTAL_STEPS + 1);
  }, [formData, goToStep, onSession]);

  return { step, formData, isLoading, updateField, nextStep, prevStep, goToStep, completeFlow };
}
