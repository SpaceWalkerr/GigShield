import { deskReason } from "../../data/payoutCopy";
import { triggerCopy } from "../../data/triggerCopy";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { onDate } from "../../utils/when";

const reviewWord = {
  approved: ["Looks fine", "ठीक", "Theek"],
  escalated: ["Passed up", "आगे भेजा", "Aage bheja"],
};

/** Who decided what, and what the system saw. Newest first. */
export default function Logs({ ops }) {
  const t = useT();
  const { decisions, reviews, audit, insights } = ops;
  const causeOf = (id, fallback) => (triggerCopy[id] ? t(...triggerCopy[id].name) : fallback || id);

  const block = (title, items, empty, row) => (
    <section>
      <h2 className="t-3">{title}</h2>
      {items.length ? <ul className="rows log-rows">{items.map(row)}</ul> : <p className="soft">{empty}</p>}
    </section>
  );

  return (
    <div className="ops-logs">
      {block(t("Decisions by hand", "हाथ से लिए फैसले", "Haath se liye faisle"), decisions.slice(0, 8), t("None yet.", "अभी कोई नहीं।", "Abhi koi nahin."), (item) => (
        <li key={item.id}>
          <strong>{item.decision === "approve" ? t("Paid", "भुगतान किया", "Paid") : t("Kept stopped", "रुका रखा", "Ruka rakha")}</strong>
          <span className="num">
            {item.payoutId}
            <span className="small muted">{t(...deskReason(item.reasonCode))}</span>
          </span>
          <time className="muted">{onDate(item.at, t, true)}</time>
        </li>
      ))}
      {block(t("Checks", "जांच", "Checks"), audit.slice(0, 8), t("No checks recorded yet.", "अभी कोई जांच दर्ज नहीं।", "Abhi koi check record nahin."), (item) => (
        <li key={item.id}>
          <strong>{causeOf(item.triggerId)}</strong>
          <span className="num">
            {formatCurrency(item.payoutAmount || 0)}
            <span className="small muted">{t(`${item.confidence}% sure`, `${item.confidence}% पक्का`, `${item.confidence}% sure`)}</span>
          </span>
          <time className="muted">{onDate(item.createdAt, t, true)}</time>
        </li>
      ))}
      {block(t("Team reviews", "टीम की जांच", "Team reviews"), reviews.slice(0, 8), t("None yet.", "अभी कोई नहीं।", "Abhi koi nahin."), (item) => (
        <li key={item.actionId}>
          <strong>{reviewWord[item.decision] ? t(...reviewWord[item.decision]) : item.decision}</strong>
          <span>
            {item.targetWorkerId}
            <span className="small muted">{item.reason}</span>
          </span>
          <time className="muted">{onDate(item.createdAt, t, true)}</time>
        </li>
      ))}
      {block(t("Stoppages in the city", "शहर की रुकावटें", "Shehar ki rukawatein"), insights.stops, t("Nothing recorded this week.", "इस हफ्ते कुछ दर्ज नहीं।", "Is hafte kuch record nahin."), (item) => (
        <li key={item.id}>
          <strong>{causeOf(item.triggerKey, item.label)}</strong>
          <span>
            {cityName(item.city, t)}
            <span className="small muted">
              {item.severity}, {item.status}
            </span>
          </span>
          <time className="muted">{onDate(item.createdAt, t, true)}</time>
        </li>
      ))}
      {block(t("Weather checks", "मौसम जांच", "Weather checks"), insights.scans, t("None recorded yet.", "अभी कोई दर्ज नहीं।", "Abhi koi record nahin."), (item) => (
        <li key={item.id}>
          <strong>{cityName(item.city, t)}</strong>
          <span>
            {t(`${item.riskLevel} risk`, `${item.riskLevel} जोखिम`, `${item.riskLevel} risk`)}
            <span className="small muted">{item.explanation}</span>
          </span>
          <time className="muted">{onDate(item.assessedAt, t, true)}</time>
        </li>
      ))}
    </div>
  );
}
