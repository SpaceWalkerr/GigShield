import { Link } from "react-router-dom";
import { TriggerIcon } from "../../components/ui/icons";
import { triggerCopy } from "../../data/triggerCopy";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { ago } from "../../utils/when";

const severity = {
  low: ["watch", ["Mild", "हल्का", "Halka"]],
  medium: ["watch", ["Moderate", "मध्यम", "Medium"]],
  high: ["warn", ["Serious", "गंभीर", "Serious"]],
  critical: ["stop", ["Severe", "बहुत गंभीर", "Bahut serious"]],
};
const claimWord = {
  paid: ["Paid", "भुगतान हुआ", "Paid"],
  approved: ["Approved", "मंज़ूर", "Approved"],
  initiated: ["Started", "शुरू हुआ", "Shuru hua"],
  reviewing: ["Being checked", "जांच जारी", "Check ho raha hai"],
  rejected: ["Not paid", "भुगतान नहीं", "Pay nahin hua"],
};

/** What stopped riders in this city lately, and what was started for you. */
export default function NearbyTab({ dash }) {
  const t = useT();
  const { claims, disruptions } = dash;
  const city = cityName(dash.city, t);

  return (
    <div className="tab-split even">
      <div>
        <h3 className="t-2">{t(`Lately in ${city}`, `हाल में ${city} में`, `Haal mein ${city} mein`)}</h3>
        {disruptions.length ? (
          <ul className="rows near-rows">
            {disruptions.slice(0, 4).map((item) => {
              const [level, word] = severity[item.severity] || severity.medium;
              return (
                <li key={item.id}>
                  <TriggerIcon id={item.triggerKey} size={26} />
                  <div>
                    <strong>{t(...(triggerCopy[item.triggerKey]?.name ?? [item.label]))}</strong>
                    <p className="small muted">{[item.zoneName || cityName(item.city, t), ago(item.createdAt, t)].filter(Boolean).join(", ")}</p>
                  </div>
                  <span className="level" data-level={level}>
                    {t(...word)}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="soft">
            {t(
              "Nothing reported this week. Reports appear here once riders near you or the live feeds send them.",
              "इस हफ्ते कोई रिपोर्ट नहीं। पास के राइडर या लाइव फ़ीड से रिपोर्ट आते ही यहां दिखेगी।",
              "Is hafte koi report nahin. Paas ke riders ya live feeds se report aate hi yahan dikhegi.",
            )}
          </p>
        )}
        <Link to="/community-heatmap" className="link">
          {t("Open the community map", "राइडर मैप खोलें", "Community map kholo")}
        </Link>
      </div>

      <div>
        <h3 className="t-2">{t("Started for you", "आपके लिए शुरू हुए", "Aapke liye shuru hue")}</h3>
        {claims.length ? (
          <ul className="rows near-rows">
            {claims.slice(0, 4).map((item) => (
              <li key={item.id}>
                <TriggerIcon id={item.triggerKey} size={26} />
                <div>
                  <strong>
                    {item.triggerKey && triggerCopy[item.triggerKey] ? t(...triggerCopy[item.triggerKey].name) : item.claimNumber}, {formatCurrency(item.approvedIncomeLoss || item.estimatedIncomeLoss || 0)}
                  </strong>
                  <p className="small muted">{[item.zoneName || cityName(item.city, t), ago(item.createdAt, t)].filter(Boolean).join(", ")}</p>
                </div>
                <span className="level" data-level={item.tone === "positive" ? "go" : "watch"}>
                  {t(...(claimWord[item.status] ?? [item.status]))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="soft">
            {t(
              "Nothing yet. When GigShield starts a payout on its own, you'll see it here first.",
              "अभी कुछ नहीं। GigShield जब खुद भुगतान शुरू करेगा, सबसे पहले यहां दिखेगा।",
              "Abhi kuch nahin. GigShield jab khud payout shuru karega, sabse pehle yahan dikhega.",
            )}
          </p>
        )}
        <Link to="/payout-history" className="link">
          {t("All payouts", "सभी भुगतान", "Saare payouts")}
        </Link>
      </div>
    </div>
  );
}
