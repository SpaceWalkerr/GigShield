import { Link } from "react-router-dom";
import planDetails from "../../data/planDetails.json";
import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { clock, coverHours } from "../../utils/dayHours";
import { formatCurrency } from "../../utils/format";
import { getPersonaRiskProfile } from "../../utils/onboardingProfile";
import { getDailyPayoutCap } from "../../utils/payout";
import { calculateWeeklyPremium } from "../../utils/pricing";

const appNames = { zomato: "Zomato", swiggy: "Swiggy", blinkit: "Blinkit", zepto: "Zepto" };

export default function StepSuccess({ formData }) {
  const t = useT();
  const plan = planDetails.find((entry) => entry.id === formData.selectedPlanId) ?? planDetails[1];
  const risk = getPersonaRiskProfile(formData);
  const price = calculateWeeklyPremium({
    basePremium: plan.weeklyPremium,
    platformCount: formData.platform === "both" ? 2 : 1,
    riskLevel: risk.riskLevel,
  }).adjustedPremium;
  const [from, to] = coverHours(plan.coverageHours);

  return (
    <div className="step">
      <p className="lede soft">
        {t(
          "All four corners are tied. If something on your list stops work in your cover hours, we'll tell you here.",
          "चारों कोने बंध गए। कवर के घंटों में लिस्ट की कोई चीज़ काम रोके, तो हम यहीं बताएंगे।",
          "Chaaron kone bandh gaye. Cover ke ghanton mein list ki koi cheez kaam roke, toh hum yahin batayenge.",
        )}
      </p>
      <dl className="pairs">
        <div>
          <dt>{t("Plan", "प्लान", "Plan")}</dt>
          <dd>{t(`${plan.name}, ${formatCurrency(price)} a week`, `${plan.name}, हफ्ते के ${formatCurrency(price)}`, `${plan.name}, hafte ke ${formatCurrency(price)}`)}</dd>
        </div>
        <div>
          <dt>{t("Hours", "घंटे", "Ghante")}</dt>
          <dd>{to - from === 24 ? t("All day, all night", "दिन-रात", "Din-raat") : `${clock(from)} – ${clock(to)}`}</dd>
        </div>
        <div>
          <dt>{t("Most in a day", "दिन में ज़्यादा से ज़्यादा", "Din mein zyada se zyada")}</dt>
          <dd>{formatCurrency(getDailyPayoutCap(plan.id))}</dd>
        </div>
        <div>
          <dt>{t("App", "ऐप", "App")}</dt>
          <dd>{formData.platform === "both" ? "Zomato, Swiggy" : appNames[formData.platform] || "–"}</dd>
        </div>
        <div>
          <dt>{t("Watching for", "नज़र किस पर", "Nazar kis par")}</dt>
          <dd>{(formData.coverageTriggers || []).map((id) => t(...triggerCopy[id.replace("_", "-")].name)).join(", ")}</dd>
        </div>
      </dl>
      <Link to="/dashboard" className="btn btn-rope btn-lg btn-block">
        {t("Open my cover", "मेरा कवर खोलें", "Mera cover kholo")}
      </Link>
      <Link to="/triggers" className="link">
        {t("See the rate list", "रेट लिस्ट देखें", "Rate list dekho")}
      </Link>
    </div>
  );
}
