import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageCover from "../../components/shell/PageCover";
import DayStrip from "../../components/ui/DayStrip";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";
import { clock, coverHours } from "../../utils/dayHours";
import { formatCurrency } from "../../utils/format";

function useHourNow() {
  const read = () => new Date().getHours() + new Date().getMinutes() / 60;
  const [hour, setHour] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setHour(read()), 30000);
    return () => window.clearInterval(id);
  }, []);
  return hour;
}

/** Printed on the tarp: am I covered now, what has been paid, what do I do next. */
export default function CoverNow({ session, dash }) {
  const t = useT();
  const hour = useHourNow();
  const { plan, price, apps, dailyCap, paidTodayAmount, waitingPayout } = dash;
  const city = cityName(dash.city, t);
  const [from, to] = coverHours(plan.coverageHours);
  const allDay = to - from === 24;
  const isOn = hour >= from && hour < to;
  const first = (session?.name || "Rider").trim().split(/\s+/)[0];

  const title =
    apps.length === 0
      ? t(`${first}, link an app to be covered`, `${first}, कवर के लिए एक ऐप जोड़ें`, `${first}, cover ke liye ek app jodo`)
      : allDay
        ? t(`${first}, you're covered day and night`, `${first}, आप दिन-रात कवर में हैं`, `${first}, aap din-raat cover mein ho`)
        : isOn
          ? t(`${first}, you're covered until ${clock(to)}`, `${first}, आप ${clock(to)} तक कवर में हैं`, `${first}, aap ${clock(to)} tak cover mein ho`)
          : t(`${first}, your cover starts at ${clock(from)}`, `${first}, आपका कवर ${clock(from)} से शुरू होगा`, `${first}, aapka cover ${clock(from)} se shuru hoga`);

  return (
    <PageCover className="now-cover">
      <div className="now">
        <div>
          <h1 className="t-1">{title}</h1>
          <p className="lede">
            {t(
              `${plan.name} plan in ${city}, ${formatCurrency(price.adjustedPremium)} a week.`,
              `${city} में ${plan.name} प्लान, ${formatCurrency(price.adjustedPremium)} प्रति हफ्ता।`,
              `${city} mein ${plan.name} plan, ${formatCurrency(price.adjustedPremium)} per hafta.`,
            )}
          </p>
          <div className="now-day">
            <DayStrip hours={plan.coverageHours} now={hour} />
          </div>
        </div>

        <div className="now-money">
          {waitingPayout ? (
            <>
              <p>{t("Waiting for you", "आपका इंतज़ार कर रहा है", "Aapka intezaar kar raha hai")}</p>
              <p className="t-1 display num">{formatCurrency(waitingPayout.payoutAmount)}</p>
              <Link to="/payout" className="btn btn-rope btn-lg btn-block">
                {t("Take a selfie to get it", "सेल्फी लें और पाएं", "Selfie lo aur paao")}
              </Link>
            </>
          ) : (
            <>
              {paidTodayAmount > 0 ? (
                <>
                  <p>{t("Paid to you today", "आज आपको मिले", "Aaj aapko mile")}</p>
                  <p className="t-1 display num">{formatCurrency(paidTodayAmount)}</p>
                  <div>
                    <div className="meter" style={{ "--p": `${Math.min(100, (paidTodayAmount / dailyCap) * 100)}%`, "--f": "var(--rope)" }} />
                    <p className="small now-limit">
                      {t(
                        `Your plan pays up to ${formatCurrency(dailyCap)} a day`,
                        `आपका प्लान रोज़ ${formatCurrency(dailyCap)} तक देता है`,
                        `Aapka plan roz ${formatCurrency(dailyCap)} tak deta hai`,
                      )}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p>{t("If work stops today, you get up to", "आज काम रुके तो मिलेंगे", "Aaj kaam ruke toh milenge")}</p>
                  <p className="t-1 display num">{formatCurrency(dailyCap)}</p>
                </>
              )}
              <a href="#stoppage" className="btn btn-rope btn-lg btn-block">
                {t("Something stopped my work", "मेरा काम रुक गया", "Mera kaam ruk gaya")}
              </a>
            </>
          )}
        </div>
      </div>
    </PageCover>
  );
}
