import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { NoCover } from "../components/shell/PageCover";
import TarpStage from "../components/ui/TarpStage";
import StepCoverage from "../components/verification/StepCoverage";
import StepPlatform from "../components/verification/StepPlatform";
import StepProfile from "../components/verification/StepProfile";
import StepRiderProof from "../components/verification/StepRiderProof";
import StepSuccess from "../components/verification/StepSuccess";
import planDetails from "../data/planDetails.json";
import { useT } from "../hooks/useT";
import { TOTAL_STEPS, useVerificationFlow } from "../hooks/useVerificationFlow";
import "./protect/protect.css";

const camera = { fov: 33, eye: [0, 3.0, 5.7], at: [0, -0.46, 0] };

export default function GetProtected({ setSession }) {
  const t = useT();
  const [params] = useSearchParams();
  const heading = useRef(null);
  const firstPaint = useRef(true);

  // The plans page hands over what the rider already chose
  const initial = useMemo(() => {
    const plan = planDetails.find((entry) => entry.id === params.get("plan"));
    return {
      ...(plan ? { selectedPlanId: plan.id } : null),
      ...(Number(params.get("platforms")) > 1 ? { platform: "both" } : null),
    };
  }, [params]);

  const { step, formData, isLoading, updateField, nextStep, prevStep, completeFlow } = useVerificationFlow({ initial, onSession: setSession });

  const done = step - 1;
  const ties = [0, 1, 2, 3].map((corner) => done > corner);
  const firstName = formData.fullName.trim().split(/\s+/)[0] || "";
  const titles = [
    t("First, about you", "पहले, अपने बारे में", "Pehle, apne baare mein"),
    t("Your delivery app", "आपका डिलीवरी ऐप", "Aapka delivery app"),
    t("Show it's you", "दिखाएं कि यह आप हैं", "Dikhao ki yeh aap ho"),
    t("Choose your cover", "अपना कवर चुनें", "Apna cover chuno"),
    firstName ? t(`${firstName}, you're under cover`, `${firstName}, आप कवर में हैं`, `${firstName}, aap cover mein ho`) : t("You're under cover", "आप कवर में हैं", "Aap cover mein ho"),
  ];

  // Each step starts at its own heading, for thumbs and for screen readers
  useEffect(() => {
    if (firstPaint.current) {
      firstPaint.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const StepView = [StepProfile, StepPlatform, StepRiderProof, StepCoverage, StepSuccess][done];

  return (
    <main className="protect">
      <NoCover />
      <TarpStage className="protect-stage" ties={ties} print={firstName.toUpperCase().slice(0, 12)} rain={0.9} ground={-1.05} camera={camera} zoom={1.2}>
        <div className="protect-back" aria-hidden="true">
          <span className="rainfall" />
        </div>
        <ol className="protect-corners" aria-label={t("Progress", "प्रगति", "Progress")}>
          {[t("You", "आप", "Aap"), t("App", "ऐप", "App"), t("Proof", "सबूत", "Proof"), t("Plan", "प्लान", "Plan")].map((label, corner) => (
            <li key={label} aria-current={corner === done ? "step" : undefined}>
              <span className="knot" data-on={done > corner} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ol>
      </TarpStage>

      <section className="protect-form">
        {step > 1 && step <= TOTAL_STEPS ? (
          <button type="button" className="link protect-back-btn" onClick={prevStep}>
            <ArrowLeft size={20} strokeWidth={2.5} aria-hidden="true" />
            {t("Back", "पीछे", "Peeche")}
          </button>
        ) : null}
        <h1 ref={heading} tabIndex={-1} className="t-1">
          {titles[done]}
        </h1>
        {step === 1 ? (
          <p className="soft protect-intro">
            {t("Four short steps. Each one ties a corner.", "चार छोटे कदम। हर कदम एक कोना बांधता है।", "Chaar chhote steps. Har step ek kona baandhta hai.")}
          </p>
        ) : null}
        <StepView formData={formData} updateField={updateField} onNext={nextStep} onActivate={completeFlow} isLoading={isLoading} />
      </section>
    </main>
  );
}
