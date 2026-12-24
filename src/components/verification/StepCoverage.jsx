import { useState } from "react";
import planDetails from "../../data/planDetails.json";
import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { clock, coverHours } from "../../utils/dayHours";
import { formatCurrency } from "../../utils/format";
import { getPersonaRiskProfile } from "../../utils/onboardingProfile";
import { getDailyPayoutCap } from "../../utils/payout";
import { calculateWeeklyPremium } from "../../utils/pricing";
import DayStrip from "../ui/DayStrip";
import { Picks } from "../ui/Field";

const watchable = [
  { id: "heavy_rain", copy: "heavy-rain" },
  { id: "heatwave", copy: "heatwave" },
  { id: "aqi_spike", copy: "aqi-spike" },
  { id: "platform_outage", copy: "platform-outage" },
];

const tone = { Low: "go", Medium: "watch", High: "stop" };

export default function StepCoverage({ formData, updateField, onActivate, isLoading }) {
  const t = useT();
  const [checked, setChecked] = useState(false);
  const watching = formData.coverageTriggers || [];
  const risk = getPersonaRiskProfile(formData);
  const priceOf = (plan) =>
    calculateWeeklyPremium({
      basePremium: plan.weeklyPremium,
      platformCount: formData.platform === "both" ? 2 : 1,
      riskLevel: risk.riskLevel,
    }).adjustedPremium;
  const plan = planDetails.find((entry) => entry.id === formData.selectedPlanId) ?? planDetails[1];
  const missing = watching.length === 0;

  const drivers = {
    "AQI volatility": t("bad air", "खराब हवा", "kharab hawa"),
    "rain exposure": t("rain", "बारिश", "baarish"),
    "platform dependency": t("app outages", "ऐप बंद होना", "app outage"),
    "multi-app activity": t("two apps", "दो ऐप", "do apps"),
    "high disruption city": t("your city", "आपका शहर", "aapka shehar"),
    "long weekly exposure": t("long hours", "लंबे घंटे", "lambe ghante"),
  };

  const submit = (event) => {
    event.preventDefault();
    setChecked(true);
    if (missing) {
      document.querySelector('input[name="watch"]')?.focus();
      return;
    }
    onActivate();
  };

  return (
    <form className="step" onSubmit={submit} noValidate>
      <Picks
        legend={t("What should we watch for?", "हम किस पर नज़र रखें?", "Hum kis par nazar rakhein?")}
        hint={t(
          "Each one you add raises your risk score a little, which can change the price.",
          "हर एक जोड़ने से जोखिम स्कोर थोड़ा बढ़ता है, जिससे दाम बदल सकता है।",
          "Har ek jodne se risk score thoda badhta hai, jisse price badal sakta hai.",
        )}
        type="checkbox"
        name="watch"
        isPicked={(id) => watching.includes(id)}
        onPick={(id) => updateField("coverageTriggers", watching.includes(id) ? watching.filter((entry) => entry !== id) : [...watching, id])}
        error={checked && missing ? t("Pick at least one.", "कम से कम एक चुनें।", "Kam se kam ek chuno.") : ""}
        options={watchable.map((entry) => ({ id: entry.id, label: t(...triggerCopy[entry.copy].name), text: t(...triggerCopy[entry.copy].when) }))}
      />

      <div className="step-risk" data-level={tone[risk.riskLevel]}>
        <p className="level">
          {
            {
              Low: t("Low risk", "कम जोखिम", "Kam risk"),
              Medium: t("Medium risk", "मध्यम जोखिम", "Medium risk"),
              High: t("High risk", "ज़्यादा जोखिम", "Zyada risk"),
            }[risk.riskLevel]
          }
          <span className="num">{risk.score}/100</span>
        </p>
        <div className="meter" style={{ "--p": `${risk.score}%` }} />
        {risk.drivers.length > 0 ? (
          <p className="hint">
            {t("Mostly from ", "ज़्यादातर वजह: ", "Zyadatar wajah: ")}
            {risk.drivers.map((driver) => drivers[driver] ?? driver).join(", ")}
          </p>
        ) : null}
      </div>

      <Picks
        legend={t("Your plan", "आपका प्लान", "Aapka plan")}
        name="plan"
        columns={1}
        isPicked={(id) => formData.selectedPlanId === id}
        onPick={(id) => updateField("selectedPlanId", id)}
        options={planDetails.map((entry) => {
          const [from, to] = coverHours(entry.coverageHours);
          const cap = formatCurrency(getDailyPayoutCap(entry.id));
          const hours = to - from === 24 ? t("All 24 hours", "पूरे 24 घंटे", "Poore 24 ghante") : `${clock(from)} – ${clock(to)}`;
          return {
            id: entry.id,
            label: entry.id === risk.recommendedPlanId ? t(`${entry.name}, suits your risk`, `${entry.name}, आपके जोखिम के हिसाब से`, `${entry.name}, aapke risk ke hisaab se`) : entry.name,
            text: t(`${hours}, up to ${cap} a day`, `${hours}, दिन में ${cap} तक`, `${hours}, din mein ${cap} tak`),
            end: formatCurrency(priceOf(entry)),
          };
        })}
      />
      <DayStrip hours={plan.coverageHours} />

      <button type="submit" className="btn btn-rope btn-lg btn-block" disabled={isLoading}>
        {isLoading ? <span className="waiting" aria-hidden="true" /> : null}
        {isLoading
          ? t("Tying it down", "बांधा जा रहा है", "Baandha ja raha hai")
          : t(`Start cover, ${formatCurrency(priceOf(plan))} a week`, `कवर शुरू करें, हफ्ते के ${formatCurrency(priceOf(plan))}`, `Cover shuru karo, hafte ke ${formatCurrency(priceOf(plan))}`)}
      </button>
      <p className="hint">
        {t(
          "Covers lost income only. Not health, life, accidents or vehicle repair. Cancel any time.",
          "सिर्फ खोई हुई कमाई कवर होती है। सेहत, जीवन, दुर्घटना या गाड़ी की मरम्मत नहीं। कभी भी बंद करें।",
          "Sirf khoyi hui kamai cover hoti hai. Health, life, accident ya gaadi ki repair nahin. Kabhi bhi band karo.",
        )}
      </p>
    </form>
  );
}
