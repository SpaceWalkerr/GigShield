import { Link } from "react-router-dom";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { linkableApps } from "../../utils/linkedApps";

const riskWord = {
  Low: ["Low", "कम", "Low"],
  Medium: ["Medium", "मध्यम", "Medium"],
  High: ["High", "ज़्यादा", "High"],
};

/** Which apps are linked, and how the weekly price is made up. */
export default function PlanTab({ dash }) {
  const t = useT();
  const { apps, toggleApp, plan, price, riskLevel, optimizer } = dash;
  const suggestion = optimizer.recommendedPlan.id !== plan.id ? optimizer.recommendedPlan : null;
  const riskFee = price.adjustedPremium - price.subtotal;

  return (
    <div className="tab-split">
      <div>
        <h3 className="t-2">{t("Your delivery apps", "आपके डिलीवरी ऐप", "Aapke delivery apps")}</h3>
        <p className="soft">
          {t("Your plan covers one. Each extra app adds ₹12 a week.", "प्लान में एक ऐप शामिल है। हर और ऐप के ₹12 प्रति हफ्ता।", "Plan mein ek app shaamil hai. Har extra app ke ₹12 per hafta.")}
        </p>
        <ul className="rows app-rows">
          {linkableApps.map((name) => {
            const on = apps.includes(name);
            return (
              <li key={name}>
                <span id={`app-${name}`} className="t-4">
                  {name}
                </span>
                <span className="muted">{on ? t("Linked", "जुड़ा है", "Linked") : t("Not linked", "नहीं जुड़ा", "Linked nahin")}</span>
                <button type="button" role="switch" className="switch" aria-checked={on} aria-labelledby={`app-${name}`} onClick={() => toggleApp(name)} />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="slab">
        <h3 className="t-3">{t("What you pay each week", "हर हफ्ते का खर्च", "Har hafte ka kharcha")}</h3>
        <dl className="pairs plan-sum">
          <div>
            <dt>{t(`${plan.name} plan`, `${plan.name} प्लान`, `${plan.name} plan`)}</dt>
            <dd>{formatCurrency(price.basePremium)}</dd>
          </div>
          <div>
            <dt>
              {price.extraPlatforms === 1
                ? t("1 extra app", "1 और ऐप", "1 extra app")
                : t(`${price.extraPlatforms} extra apps`, `${price.extraPlatforms} और ऐप`, `${price.extraPlatforms} extra apps`)}
            </dt>
            <dd>{formatCurrency(price.platformLoadFee)}</dd>
          </div>
          <div>
            <dt>{t(`Risk level: ${riskWord[riskLevel][0]}`, `जोखिम: ${riskWord[riskLevel][1]}`, `Risk level: ${riskWord[riskLevel][2]}`)}</dt>
            <dd>{formatCurrency(riskFee)}</dd>
          </div>
          <div className="plan-total">
            <dt>{t("Total", "कुल", "Total")}</dt>
            <dd>{formatCurrency(price.adjustedPremium)}</dd>
          </div>
        </dl>
        <p className="soft">
          {suggestion
            ? t(
                `Work has stopped often lately. ${suggestion.name} would cost ${formatCurrency(optimizer.recommendedPremium)} a week and pays more each time.`,
                `हाल में काम कई बार रुका है। ${suggestion.name} का खर्च ${formatCurrency(optimizer.recommendedPremium)} प्रति हफ्ता होगा और हर बार ज़्यादा मिलेगा।`,
                `Haal mein kaam kai baar ruka hai. ${suggestion.name} ka kharcha ${formatCurrency(optimizer.recommendedPremium)} per hafta hoga aur har baar zyada milega.`,
              )
            : t(
                `${plan.name} still fits how often your work stops.`,
                `काम जितनी बार रुकता है, उसके लिए ${plan.name} ठीक है।`,
                `Kaam jitni baar rukta hai, uske liye ${plan.name} theek hai.`,
              )}
        </p>
        <Link to="/pricing" className="btn btn-tarp">
          {suggestion ? t(`Look at ${suggestion.name}`, `${suggestion.name} देखें`, `${suggestion.name} dekho`) : t("Compare plans", "प्लान की तुलना करें", "Plans compare karo")}
        </Link>
      </div>
    </div>
  );
}
