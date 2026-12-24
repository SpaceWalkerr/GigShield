import Sheet from "../../components/ui/Sheet";
import { TriggerIcon } from "../../components/ui/icons";
import planDetails from "../../data/planDetails.json";
import triggerEvents from "../../data/triggerEvents.json";
import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { getDailyPayoutCap } from "../../utils/payout";

/** The printed rate list every shop hangs outside, for lost shifts. */
export default function RateList() {
  const t = useT();
  return (
    <section className="rates">
      <div className="wrap">
        <Sheet className="rates-sheet">
          <div className="rates-head">
            <h2>
              {t("Rate list", "रेट लिस्ट", "Rate list")}
              <span aria-hidden="true" lang={t("hi", "en", "hi")}>
                {t("रेट लिस्ट", "Rate list", "रेट लिस्ट")}
              </span>
            </h2>
            <p className="lede">
              {t(
                "Seven things stop a shift. Each has a fixed amount, so you know it before the day goes wrong.",
                "सात चीज़ें शिफ्ट रोकती हैं। हर एक की रकम तय है, इसलिए दिन बिगड़ने से पहले ही आपको पता होती है।",
                "Saat cheezein shift rokti hain. Har ek ki rakam tay hai, isliye din bigadne se pehle hi pata hoti hai.",
              )}
            </p>
          </div>

          <table className="rates-table">
            <thead>
              <tr>
                <th scope="col">{t("What stops your shift", "शिफ्ट क्यों रुकी", "Shift kyun ruki")}</th>
                {planDetails.map((plan) => (
                  <th key={plan.id} scope="col">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {triggerEvents.map((trigger) => (
                <tr key={trigger.id}>
                  <th scope="row">
                    <TriggerIcon id={trigger.id} size={30} />
                    <span>
                      <strong>{t(...triggerCopy[trigger.id].name)}</strong>
                      <small>{t(...triggerCopy[trigger.id].when)}</small>
                    </span>
                  </th>
                  {planDetails.map((plan) => (
                    <td key={plan.id}>
                      <i>₹</i>
                      {trigger.payoutByPlan[plan.id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{t("Most you can get in a day", "एक दिन में ज़्यादा से ज़्यादा", "Ek din mein zyada se zyada")}</th>
                {planDetails.map((plan) => (
                  <td key={plan.id}>
                    <i>₹</i>
                    {getDailyPayoutCap(plan.id).toLocaleString("en-IN")}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </Sheet>
      </div>
    </section>
  );
}
