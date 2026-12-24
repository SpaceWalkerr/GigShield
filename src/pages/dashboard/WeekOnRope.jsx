import { useRef } from "react";
import { Link } from "react-router-dom";
import { TriggerIcon } from "../../components/ui/icons";
import { triggerCopy } from "../../data/triggerCopy";
import { useOnScreen } from "../../hooks/useMotion";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { weekdays } from "../../utils/when";

/**
 * Seven days on one rope. A day that paid out has a length of tarp hanging from
 * it, as long as its share of the daily limit.
 */
export default function WeekOnRope({ week, dailyCap, total }) {
  const t = useT();
  const line = useRef(null);
  const seen = useOnScreen(line, { once: true, threshold: 0.4 });
  const quiet = week.every((day) => day.paid === 0);

  return (
    <section className="week-rope-section">
      <div className="wrap week-rope-head">
        <h2 className="t-1">{t("Your last seven days", "आपके पिछले सात दिन", "Aapke pichle saat din")}</h2>
        <p className="lede soft">
          {quiet
            ? t(
                "No payouts yet. When a day goes wrong, what you were paid hangs here.",
                "अभी कोई भुगतान नहीं। जिस दिन काम रुकेगा, उस दिन की रकम यहां टंगी दिखेगी।",
                "Abhi koi payout nahin. Jis din kaam rukega, us din ki rakam yahan tangi dikhegi.",
              )
            : t(
                `${formatCurrency(total)} paid to you. The longer the cloth, the more that day paid.`,
                `आपको ${formatCurrency(total)} मिले। कपड़ा जितना लंबा, उस दिन उतना ज़्यादा मिला।`,
                `Aapko ${formatCurrency(total)} mile. Kapda jitna lamba, us din utna zyada mila.`,
              )}
        </p>
      </div>

      <div ref={line} className="hang" data-seen={seen || undefined} data-quiet={quiet || undefined}>
        <span className="rope" aria-hidden="true" />
        <ol className="wrap">
          {week.map((day, index) => (
            <li key={day.key} data-today={day.isToday || undefined}>
              {day.paid > 0 ? null : <i className="eyelet" aria-hidden="true" />}
              {day.paid > 0 ? (
                <>
                  <span className="hang-ties" aria-hidden="true">
                    <i className="eyelet" />
                    <i className="eyelet" />
                  </span>
                  <span className="hang-cloth" aria-hidden="true" style={{ "--h": Math.min(1, day.paid / dailyCap), "--i": index }} />
                  <span className="hang-sum" style={{ "--i": index }}>
                    <b className="num">{formatCurrency(day.paid)}</b>
                    {day.triggerId ? <TriggerIcon id={day.triggerId} size={26} /> : null}
                    {day.triggerId ? <span className="sr-only">{t(...(triggerCopy[day.triggerId]?.name ?? ["", "", ""]))}</span> : null}
                  </span>
                </>
              ) : null}
              <span className="hang-day">
                {day.isToday ? t("Today", "आज", "Aaj") : t(...weekdays[day.date.getDay()])}
                {day.paid > 0 ? null : <span className="sr-only">{t("no payout", "भुगतान नहीं", "payout nahin")}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="wrap">
        <Link to="/payout-history" className="link">
          {t("All payouts", "सभी भुगतान", "Saare payouts")}
        </Link>
      </div>
    </section>
  );
}
