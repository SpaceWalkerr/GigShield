import { LocateFixed, RotateCw } from "lucide-react";
import RideScene from "../../components/scene/RideScene";
import triggerEvents from "../../data/triggerEvents.json";
import { airWords, skyWord } from "../../data/weatherCopy";
import { cityName } from "../../data/cityPlaces";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { timeOf } from "../../utils/when";
import { readingCopy } from "./useLiveCheck";

function duskAt(hour) {
  if (hour >= 20 || hour < 5) return 0.95;
  if (hour >= 18 || hour < 6) return 0.55;
  return 0;
}

/** The street outside, drawn from the live reading, with the reading beside it. */
export default function OutsideNow({ live, city, plan, onClaim }) {
  const t = useT();
  const town = cityName(city, t);
  const { status, data, exact, run, locate, locating, locationOff } = live;
  const story = readingCopy(data);
  const weather = data?.liveWeather;
  const raining = story.scene === "rain";
  const amount = story.trigger && data?.riskLevel === "high" ? triggerEvents.find((event) => event.id === story.trigger)?.payoutByPlan?.[plan.id] : 0;
  const busy = status === "loading";
  const place = exact ? t("where you are", "जहां आप हैं", "jahan aap ho") : town;

  const facts = weather
    ? [
        [t("Feels like", "महसूस होता है", "Feels like"), Number.isFinite(weather.feelsLike) ? `${Math.round(weather.feelsLike)}°C` : null],
        [t("Air quality", "हवा की गुणवत्ता", "Air quality"), weather.aqi ? `${t(...airWords[weather.aqi])}, ${weather.aqi}/5` : null],
        [t("Wind", "हवा की रफ्तार", "Wind"), Number.isFinite(weather.windSpeed) ? `${Math.round(weather.windSpeed)} km/h` : null],
      ].filter(([, value]) => value)
    : [];

  return (
    <section className="outside-now" aria-labelledby="outside-title">
      <RideScene
        className="outside-scene under-hem"
        dusk={raining ? Math.max(0.45, duskAt(new Date().getHours())) : duskAt(new Date().getHours())}
        rain={raining}
        weather={raining ? undefined : story.scene}
        parked={data?.riskLevel === "high"}
      />

      <div className="over-card outside-card" aria-busy={busy}>
        {!data && status !== "error" ? (
          <div className="outside-wait" role="status">
            <span className="sr-only">{t(`Checking the weather in ${town}`, `${town} का मौसम देख रहे हैं`, `${town} ka mausam dekh rahe hain`)}</span>
            <i className="skel" style={{ width: "70%", height: "2.25rem" }} />
            <i className="skel" style={{ width: "100%", height: "1.125rem" }} />
            <i className="skel" style={{ width: "82%", height: "1.125rem" }} />
          </div>
        ) : null}

        {status === "error" ? (
          <div>
            <h2 id="outside-title" className="t-2">
              {t("Can't see the weather", "मौसम नहीं दिख रहा", "Mausam nahin dikh raha")}
            </h2>
            <p className="soft">
              {t(
                "The check needs internet. Your cover still works, and you can start a payout below.",
                "जांच के लिए इंटरनेट चाहिए। आपका कवर चालू है, और नीचे से भुगतान शुरू कर सकते हैं।",
                "Check ke liye internet chahiye. Aapka cover chalu hai, aur neeche se payout shuru kar sakte ho.",
              )}
            </p>
          </div>
        ) : null}

        {data ? (
          <div aria-live="polite">
            <div className="outside-head">
              <h2 id="outside-title" className="t-2">
                {t(...story.title)}
              </h2>
              {weather ? <p className="t-2 display num">{Math.round(weather.temperature)}°</p> : null}
            </div>
            <p className="soft">
              {weather && !story.scene ? `${t(...skyWord(weather.condition))}. ` : ""}
              {t(...story.text)}
            </p>
            {amount ? (
              <button type="button" className="btn btn-rope btn-block" onClick={() => onClaim(story.trigger)}>
                {t(`Start my ${formatCurrency(amount)} payout`, `मेरा ${formatCurrency(amount)} भुगतान शुरू करें`, `Mera ${formatCurrency(amount)} payout shuru karo`)}
              </button>
            ) : null}
            {facts.length ? (
              <dl className="pairs">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        ) : null}

        <div className="outside-tools">
          <button type="button" className="btn btn-line btn-sm" onClick={run} disabled={busy}>
            <RotateCw size={18} aria-hidden="true" className={busy ? "spin" : undefined} />
            {busy ? t("Checking", "जांच रहे हैं", "Checking") : t("Check again", "फिर से जांचें", "Phir check karo")}
          </button>
          {exact ? null : (
            <button type="button" className="link" onClick={locate} disabled={locating}>
              <LocateFixed size={18} aria-hidden="true" />
              {locating ? t("Finding you", "आपको ढूंढ रहे हैं", "Aapko dhoond rahe hain") : t("Use my location", "मेरी लोकेशन लें", "Meri location lo")}
            </button>
          )}
        </div>
        {locationOff ? (
          <p className="small error" role="alert">
            {t(
              `Location is switched off, so this is the reading for the middle of ${town}.`,
              `लोकेशन बंद है, इसलिए यह ${town} के बीच की रीडिंग है।`,
              `Location band hai, isliye yeh ${town} ke beech ki reading hai.`,
            )}
          </p>
        ) : data ? (
          <p className="small muted">
            {t(`Checked for ${place} at ${timeOf(data._computedAt)}`, `${place} के लिए ${timeOf(data._computedAt)} पर जांचा`, `${place} ke liye ${timeOf(data._computedAt)} par check kiya`)}
          </p>
        ) : null}
      </div>
    </section>
  );
}
