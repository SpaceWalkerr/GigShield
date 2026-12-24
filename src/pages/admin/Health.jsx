import { useT } from "../../hooks/useT";

const riskOrder = [
  ["Low", "go", ["Low risk", "कम जोखिम", "Low risk"]],
  ["Medium", "watch", ["Medium risk", "मध्यम जोखिम", "Medium risk"]],
  ["High", "stop", ["High risk", "ज़्यादा जोखिम", "High risk"]],
  ["Unknown", "", ["Not scored", "स्कोर नहीं", "Score nahin"]],
];

/** Counted from the payout records on this device or account. No record, no number. */
export default function Health({ ops }) {
  const t = useT();
  const { stats, audit, eventCount } = ops;
  const time = (seconds) => {
    if (seconds === null) return t("No data yet", "अभी डेटा नहीं", "Abhi data nahin");
    if (seconds < 90) return t(`${seconds} sec`, `${seconds} सेकंड`, `${seconds} sec`);
    return t(`${Math.round(seconds / 60)} min`, `${Math.round(seconds / 60)} मिनट`, `${Math.round(seconds / 60)} min`);
  };
  const rows = (list) => (
    <dl className="pairs">
      {list.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
  const buckets = riskOrder.filter(([key]) => stats.risk[key]);

  return (
    <div className="ops-stack">
      <section className="health-split">
        <h2 className="t-2">
          {stats.total
            ? t(`${stats.paid} of ${stats.total} payouts went through`, `${stats.total} में से ${stats.paid} भुगतान पूरे हुए`, `${stats.total} mein se ${stats.paid} payouts poore hue`)
            : t("No payouts recorded yet", "अभी कोई भुगतान दर्ज नहीं", "Abhi koi payout record nahin")}
        </h2>
        {stats.total ? (
          <div className="split-bar" role="img" aria-label={t(`${stats.paid} paid, ${stats.stopped} stopped, ${stats.total - stats.paid - stats.stopped} still open`, `${stats.paid} मिले, ${stats.stopped} रुके`, `${stats.paid} mile, ${stats.stopped} ruke`)}>
            {[
              ["go", stats.paid, t("Paid", "मिले", "Mile")],
              ["watch", stats.total - stats.paid - stats.stopped, t("Open", "बाकी", "Baaki")],
              ["stop", stats.stopped, t("Stopped", "रुके", "Ruke")],
            ]
              .filter(([, count]) => count > 0)
              .map(([level, count, label]) => (
                <span key={level} data-level={level} style={{ flexGrow: count }}>
                  <i />
                  <b className="num">{count}</b> {label}
                </span>
              ))}
          </div>
        ) : null}
      </section>

      <div className="health-cols">
        <section>
          <h2 className="t-3">{t("How long it takes", "कितना समय लगता है", "Kitna time lagta hai")}</h2>
          {rows([
            [t("Start to paid", "शुरू से भुगतान तक", "Shuru se paid tak"), time(stats.wholeSec)],
            [t("Selfie check", "सेल्फी जांच", "Selfie check"), time(stats.selfieSec)],
            [t("Sending the money", "पैसा भेजना", "Paisa bhejna"), time(stats.sendingSec)],
          ])}
        </section>
        <section>
          <h2 className="t-3">{t("Are we stopping the right ones?", "क्या सही भुगतान रुक रहे हैं?", "Kya sahi payouts ruk rahe hain?")}</h2>
          {rows([
            [t("Stopped by a rule or check", "नियम या जांच से रुके", "Rule ya check se ruke"), stats.stopped],
            [t("Stopped by mistake", "गलती से रुके", "Galti se ruke"), `${stats.wrongPct}%`],
            [t("Checks on record", "दर्ज जांच", "Checks on record"), audit.length],
            [t("App events on record", "दर्ज ऐप इवेंट", "App events on record"), eventCount],
          ])}
        </section>
        <section>
          <h2 className="t-3">{t("Who is asking", "कौन मांग रहा है", "Kaun maang raha hai")}</h2>
          {buckets.length ? (
            <ul className="risk-bars">
              {buckets.map(([key, level, name]) => (
                <li key={key} data-level={level || undefined}>
                  <span>{t(...name)}</span>
                  <b className="num">{stats.risk[key]}</b>
                  <div className="meter" style={{ "--p": `${(stats.risk[key] / stats.total) * 100}%` }} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="soft">{t("Shows up with the first payout.", "पहले भुगतान के साथ दिखेगा।", "Pehle payout ke saath dikhega.")}</p>
          )}
        </section>
      </div>
    </div>
  );
}
