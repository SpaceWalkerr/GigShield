import { Link } from "react-router-dom";
import DayStrip from "../../components/ui/DayStrip";
import planDetails from "../../data/planDetails.json";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { clock, coverHours } from "../../utils/dayHours";
import { getDailyPayoutCap } from "../../utils/payout";

export default function DayPlans() {
  const t = useT();
  return (
    <section className="plans">
      <div className="wrap">
        <div className="plans-head">
          <h2 className="t-1">{t("How much of the day do you ride?", "दिन के कितने घंटे राइड करते हैं?", "Din ke kitne ghante ride karte ho?")}</h2>
          <p className="lede soft">
            {t(
              "Every plan runs for a week and renews on its own. Cancel whenever you like.",
              "हर प्लान एक हफ्ते का है और अपने आप रिन्यू होता है। जब चाहें बंद करें।",
              "Har plan ek hafte ka hai aur apne aap renew hota hai. Jab chaho band karo.",
            )}
          </p>
        </div>

        <ul className="plans-list">
          {planDetails.map((plan) => {
            const [from, to] = coverHours(plan.coverageHours);
            return (
              <li key={plan.id}>
                <div className="plans-name">
                  <h3 className="t-2">{plan.name}</h3>
                  <p>
                    <strong className="display num">{formatCurrency(plan.weeklyPremium)}</strong> {t("a week", "हर हफ्ते", "har hafte")}
                  </p>
                </div>
                <DayStrip hours={plan.coverageHours} />
                <div className="plans-end">
                  <p>
                    {to - from === 24
                      ? t("All 24 hours", "पूरे 24 घंटे", "Poore 24 ghante")
                      : t(`${clock(from)} to ${clock(to)}`, `${clock(from)} से ${clock(to)}`, `${clock(from)} se ${clock(to)}`)}
                    <br />
                    <span className="soft">
                      {t(
                        `up to ${formatCurrency(getDailyPayoutCap(plan.id))} a day`,
                        `दिन में ${formatCurrency(getDailyPayoutCap(plan.id))} तक`,
                        `din mein ${formatCurrency(getDailyPayoutCap(plan.id))} tak`,
                      )}
                    </span>
                  </p>
                  <Link to={`/get-protected?plan=${plan.id}`} className="btn btn-tarp">
                    {t(`Choose ${plan.name}`, `${plan.name} चुनें`, `${plan.name} chuno`)}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="small muted">
          {t(
            "Riding for more than one app, or in a high-risk area, changes the price. ",
            "एक से ज़्यादा ऐप या ज़्यादा जोखिम वाले इलाके में दाम बदलता है। ",
            "Ek se zyada app ya high-risk ilaake mein price badalta hai. ",
          )}
          <Link to="/pricing" className="underline underline-offset-4">
            {t("Work out yours", "अपना दाम देखें", "Apna price dekho")}
          </Link>
        </p>
      </div>
    </section>
  );
}
