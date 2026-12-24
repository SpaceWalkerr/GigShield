import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import { TriggerIcon } from "../components/ui/icons";
import { failureFor, stageOf } from "../data/payoutCopy";
import { triggerCopy } from "../data/triggerCopy";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import { downloadReceiptPdf, getPayoutHistory, hydratePayoutHistory, savePayoutReceipt } from "../utils/payoutReceipt";
import { timeOf } from "../utils/when";
import "./payout/payout.css";
import "./payout/history.css";

const waitingStages = ["pending-verification", "verified", "processing"];

/** paid, waiting or stopped: the three things a rider wants to tell apart. */
function kindOf(item) {
  if (item.lifecycleStatus === "settled") return "paid";
  return waitingStages.includes(item.lifecycleStatus) ? "waiting" : "stopped";
}

export default function PayoutHistoryPage() {
  const t = useT();
  const navigate = useNavigate();
  const [history, setHistory] = useState(getPayoutHistory);
  const [kind, setKind] = useState("all");
  const [cause, setCause] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    let alive = true;
    hydratePayoutHistory({ limit: 100 }).then((items) => {
      if (alive) setHistory(items);
    });
    return () => {
      alive = false;
    };
  }, []);

  const causes = useMemo(() => [...new Set(history.map((item) => item.triggerId).filter(Boolean))], [history]);
  const counts = useMemo(
    () => history.reduce((sum, item) => ({ ...sum, [kindOf(item)]: sum[kindOf(item)] + 1 }), { paid: 0, waiting: 0, stopped: 0 }),
    [history],
  );
  const total = history.reduce((sum, item) => (kindOf(item) === "paid" ? sum + Number(item.payoutAmount || 0) : sum), 0);

  const months = useMemo(() => {
    const start = from ? new Date(`${from}T00:00:00`) : null;
    const end = to ? new Date(`${to}T23:59:59`) : null;
    const groups = [];
    history.forEach((item) => {
      const at = new Date(item.createdAt || "");
      if (Number.isNaN(at.getTime())) return;
      if ((start && at < start) || (end && at > end)) return;
      if (cause !== "all" && item.triggerId !== cause) return;
      if (kind !== "all" && kindOf(item) !== kind) return;
      const key = `${at.getFullYear()}-${at.getMonth()}`;
      let group = groups.find((entry) => entry.key === key);
      if (!group) {
        group = { key, at, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }, [history, kind, cause, from, to]);

  const filtered = kind !== "all" || cause !== "all" || from || to;
  const nameOf = (id, fallback) => (triggerCopy[id] ? t(...triggerCopy[id].name) : fallback || id);
  const clear = () => {
    setKind("all");
    setCause("all");
    setFrom("");
    setTo("");
  };

  const kinds = [
    ["all", t("All", "सभी", "Sab"), history.length],
    ["paid", t("Paid", "मिले", "Mile"), counts.paid],
    ["waiting", t("Waiting", "बाकी", "Baaki"), counts.waiting],
    ["stopped", t("Not paid", "नहीं मिले", "Nahin mile"), counts.stopped],
  ];

  return (
    <main>
      <PageCover>
        <h1>
          <span className="payout-for past-title">{t("Paid to you so far", "अब तक आपको मिले", "Ab tak aapko mile")}</span>
          <span className="payout-sum num">{formatCurrency(total)}</span>
        </h1>
        <p className="lede">
          {counts.paid === 0
            ? null
            : counts.paid === 1
              ? t("From 1 payout.", "1 भुगतान से।", "1 payout se.")
              : t(`From ${counts.paid} payouts.`, `${counts.paid} भुगतानों से।`, `${counts.paid} payouts se.`)}{" "}
          {t("It's a demo, so no real money moved.", "यह डेमो है, असली पैसा नहीं भेजा गया।", "Yeh demo hai, asli paisa nahin bheja gaya.")}
        </p>
      </PageCover>

      <div className="wrap page-body past">
        {history.length === 0 ? (
          <div className="tied empty">
            <span className="knot tied-knot" aria-hidden="true" />
            <div className="past-none">
              <h2 className="t-2">{t("No payouts yet", "अभी कोई भुगतान नहीं", "Abhi koi payout nahin")}</h2>
              <p className="lede soft">
                {t(
                  "Every payout gets tied to this rope, with what it was for and when it reached you.",
                  "हर भुगतान इस रस्सी पर बंधेगा, किसलिए था और कब मिला, सब दिखेगा।",
                  "Har payout is rassi par bandhega, kis liye tha aur kab mila, sab dikhega.",
                )}
              </p>
              <Link to="/dashboard#stoppage" className="btn btn-tarp">
                {t("Start a payout", "भुगतान शुरू करें", "Payout shuru karo")}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="past-filters">
              <div className="seg" role="group" aria-label={t("Show", "दिखाएं", "Dikhao")}>
                {kinds.map(([id, name, count]) => (
                  <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>
                    {name} <span className="num">{count}</span>
                  </button>
                ))}
              </div>
              <label className="field">
                <span>{t("What for", "किसलिए", "Kis liye")}</span>
                <select className="input" value={cause} onChange={(event) => setCause(event.target.value)}>
                  <option value="all">{t("Anything", "कुछ भी", "Kuch bhi")}</option>
                  {causes.map((id) => (
                    <option key={id} value={id}>
                      {nameOf(id, id)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>{t("From", "कब से", "Kab se")}</span>
                <input type="date" className="input" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} />
              </label>
              <label className="field">
                <span>{t("To", "कब तक", "Kab tak")}</span>
                <input type="date" className="input" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} />
              </label>
            </div>

            <div aria-live="polite">
              {months.length === 0 ? (
                <div className="past-none">
                  <h2 className="t-3">{t("Nothing matches", "कुछ नहीं मिला", "Kuch nahin mila")}</h2>
                  <button type="button" className="btn btn-tarp" onClick={clear}>
                    {t("Show all payouts", "सभी भुगतान दिखाएं", "Saare payouts dikhao")}
                  </button>
                </div>
              ) : (
                months.map((month) => (
                  <section key={month.key} className="tied">
                    <h2 className="t-2">{month.at.toLocaleDateString(t("en-IN", "hi-IN", "en-IN"), { month: "long", year: "numeric" })}</h2>
                    <ol>
                      {month.items.map((item) => {
                        const itemKind = kindOf(item);
                        const stage = stageOf(item.lifecycleStatus);
                        const why = itemKind === "stopped" ? failureFor(item.failureReasonCode) : null;
                        const at = new Date(item.createdAt);
                        return (
                          <li key={item.payoutId}>
                            <span className="knot tied-knot" data-on={itemKind === "paid"} aria-hidden="true" />
                            <details className="tied-item">
                              <summary>
                                <time dateTime={item.createdAt}>
                                  <strong className="num">{at.getDate()}</strong>
                                  {at.toLocaleDateString(t("en-IN", "hi-IN", "en-IN"), { weekday: "short" })}
                                </time>
                                <span className="tied-what">
                                  <TriggerIcon id={item.triggerId} size={24} />
                                  <span>{nameOf(item.triggerId, item.triggerLabel)}</span>
                                </span>
                                <span className="tied-sum display num" data-kind={item.payoutAmount > 0 ? itemKind : undefined}>
                                  {formatCurrency(item.payoutAmount || 0)}
                                </span>
                                <span className="level tied-stage" data-level={stage.level}>
                                  {t(...stage.name)}
                                </span>
                              </summary>
                              <div className="tied-more">
                                <p>
                                  {why
                                    ? `${t(...why.title)}. ${t(...why.text)}`
                                    : itemKind === "waiting"
                                      ? t("Finish the selfie check to get this.", "इसे पाने के लिए सेल्फी जांच पूरी करें।", "Yeh paane ke liye selfie check poora karo.")
                                      : t(
                                          `Paid on the ${item.planName || ""} plan at ${timeOf(item.receivedAt || item.createdAt)}.`,
                                          `${item.planName || ""} प्लान पर ${timeOf(item.receivedAt || item.createdAt)} पर मिला।`,
                                          `${item.planName || ""} plan par ${timeOf(item.receivedAt || item.createdAt)} par mila.`,
                                        )}
                                </p>
                                <p className="small muted">
                                  {t("Payout ID", "भुगतान आईडी", "Payout ID")} <span className="num">{item.payoutId}</span>
                                </p>
                                {itemKind === "waiting" ? (
                                  <button
                                    type="button"
                                    className="btn btn-rope btn-sm"
                                    onClick={() => {
                                      savePayoutReceipt(item);
                                      navigate("/payout");
                                    }}
                                  >
                                    {t("Take the selfie", "सेल्फी लें", "Selfie lo")}
                                  </button>
                                ) : null}
                                {itemKind === "paid" ? (
                                  <button type="button" className="link" onClick={() => downloadReceiptPdf(item)}>
                                    {t("Print receipt", "रसीद प्रिंट करें", "Receipt print karo")}
                                  </button>
                                ) : null}
                              </div>
                            </details>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                ))
              )}
            </div>
            {filtered && months.length > 0 ? (
              <button type="button" className="link" onClick={clear}>
                {t("Show all payouts", "सभी भुगतान दिखाएं", "Saare payouts dikhao")}
              </button>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
