import { TriggerIcon } from "../../components/ui/icons";
import { deskReason } from "../../data/payoutCopy";
import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { ago } from "../../utils/when";

const alertCopy = {
  "anomaly-volume-spike": ["Far more forecasts than usual", "पूर्वानुमान बहुत बढ़ गए", "Forecasts normal se bahut zyada"],
  "anomaly-approval-drift": ["Approvals are off their usual rate", "मंज़ूरी की दर बदल गई है", "Approval rate badal gaya hai"],
  "anomaly-team-cluster": ["A team is unusually large", "एक टीम बहुत बड़ी है", "Ek team bahut badi hai"],
};

/** Payouts the rules stopped, and teams that look off. A person has the last word. */
export default function Queue({ ops }) {
  const t = useT();
  const { queue, teams, alerts, amountFor, decide, reviewTeam } = ops;

  return (
    <div className="ops-stack">
      {alerts.map((alert) => (
        <div key={alert.id} className="note" data-level={alert.severity === "high" ? "stop" : "warn"}>
          <div>
            <strong>{alertCopy[alert.id] ? t(...alertCopy[alert.id]) : alert.title}</strong>
            {alert.id === "anomaly-team-cluster" ? null : <p>{alert.detail}</p>}
          </div>
        </div>
      ))}

      <section>
        <h2 className="t-2">{t("Stopped payouts", "रुके हुए भुगतान", "Ruke hue payouts")}</h2>
        {queue.length ? (
          <ul className="rows decide">
            {queue.map((item) => {
              const cause = triggerCopy[item.triggerId];
              const amount = amountFor(item);
              return (
                <li key={item.payoutId}>
                  <TriggerIcon id={item.triggerId} size={28} />
                  <div>
                    <h3 className="t-4">
                      {cause ? t(...cause.name) : item.triggerLabel || item.triggerId}, {formatCurrency(amount)}
                    </h3>
                    <p>{t(...deskReason(item.failureReasonCode))}</p>
                    <p className="small muted num">
                      {item.payoutId}, {ago(item.createdAt, t)}
                    </p>
                  </div>
                  <div className="decide-do">
                    <button type="button" className="btn btn-tarp btn-sm" onClick={() => decide(item, "approve")}>
                      {t(`Pay ${formatCurrency(amount)}`, `${formatCurrency(amount)} दें`, `${formatCurrency(amount)} do`)}
                    </button>
                    <button type="button" className="btn btn-line btn-sm" onClick={() => decide(item, "reject")}>
                      {t("Keep it stopped", "रुका रहने दें", "Ruka rehne do")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="soft">
            {t("Nothing is stopped. When a rule or check blocks a payout, it lands here.", "कुछ रुका नहीं है। कोई नियम या जांच भुगतान रोके, तो वह यहां आएगा।", "Kuch ruka nahin hai. Koi rule ya check payout roke, toh woh yahan aayega.")}
          </p>
        )}
      </section>

      <section>
        <h2 className="t-2">{t("Teams to look at", "जांचने वाली टीमें", "Check karne wali teams")}</h2>
        {teams.length ? (
          <ul className="rows decide">
            {teams.slice(0, 6).map((item) => (
              <li key={item.id}>
                <span className="display num decide-score">{item.riskScore}</span>
                <div>
                  <h3 className="t-4">{item.workerId}</h3>
                  <p>
                    {t(
                      `${item.memberCount} riders, ${item.pendingRatePct}% of forecasts still open`,
                      `${item.memberCount} राइडर, ${item.pendingRatePct}% पूर्वानुमान बाकी`,
                      `${item.memberCount} riders, ${item.pendingRatePct}% forecasts baaki`,
                    )}
                  </p>
                  <p className="small muted">{item.reason}</p>
                </div>
                <div className="decide-do">
                  <button type="button" className="btn btn-tarp btn-sm" onClick={() => reviewTeam(item, "approved")}>
                    {t("Looks fine", "ठीक है", "Theek hai")}
                  </button>
                  <button type="button" className="btn btn-line btn-sm" onClick={() => reviewTeam(item, "escalated")}>
                    {t("Pass it up", "आगे भेजें", "Aage bhejo")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="soft">{t("No team looks unusual.", "कोई टीम अजीब नहीं दिख रही।", "Koi team ajeeb nahin dikh rahi.")}</p>
        )}
      </section>
    </div>
  );
}
