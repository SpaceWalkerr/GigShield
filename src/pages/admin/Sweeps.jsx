import { triggerCopy } from "../../data/triggerCopy";
import { cityName } from "../../data/cityPlaces";
import { airWords, skyWord, weatherCopy } from "../../data/weatherCopy";
import { useT } from "../../hooks/useT";
import { formatCurrency } from "../../utils/format";
import { onDate } from "../../utils/when";

// Saved events, claims and payouts all need the rider accounts to be connected
const accountsOn = import.meta.env.VITE_ENABLE_BACKEND_PERSISTENCE === "true";

const riskWord = {
  low: ["go", ["Clear", "साफ", "Clear"]],
  medium: ["watch", ["Careful", "सावधान", "Careful"]],
  high: ["stop", ["Work stopped", "काम रुका", "Kaam ruka"]],
};

/** Weather and air for every city, on demand or every two minutes. */
export default function Sweeps({ ops }) {
  const t = useT();
  const { sweep, auto, setAuto } = ops;

  return (
    <div className="ops-stack">
      <div className="slab ops-auto">
        <div>
          <h2 id="auto-sweep" className="t-3">
            {t("Check every 2 minutes", "हर 2 मिनट पर जांचें", "Har 2 minute par check karo")}
          </h2>
          <p className="soft">{t("Only while this page is open.", "सिर्फ जब तक यह पेज खुला है।", "Sirf jab tak yeh page khula hai.")}</p>
        </div>
        <button type="button" role="switch" className="switch" aria-checked={auto} aria-labelledby="auto-sweep" onClick={() => setAuto((current) => !current)} />
      </div>

      {sweep.status === "error" ? (
        <div className="note" data-level="stop" role="alert">
          <div>
            <strong>{t("The last check didn't go through", "पिछली जांच नहीं हो सकी", "Pichla check nahin ho saka")}</strong>
            <p>
              {t("The weather service didn't answer. Try again in a minute.", "मौसम सेवा ने जवाब नहीं दिया। एक मिनट बाद फिर कोशिश करें।", "Weather service ne jawab nahin diya. Ek minute baad phir try karo.")}
            </p>
            <p className="small muted">{sweep.error}</p>
          </div>
        </div>
      ) : null}

      {sweep.scannedAt ? (
        <>
          <section>
            <h2 className="t-2">{t("What it found", "क्या मिला", "Kya mila")}</h2>
            <p className="soft">
              {onDate(sweep.scannedAt, t, true)}
              {accountsOn
                ? t(
                    `. ${sweep.syncedCount} saved, ${sweep.expiredCount} old ones closed.`,
                    `। ${sweep.syncedCount} सेव हुए, ${sweep.expiredCount} पुराने बंद हुए।`,
                    `. ${sweep.syncedCount} save hue, ${sweep.expiredCount} purane band hue.`,
                  )
                : null}
            </p>
            <ul className="rows scan-rows">
              {sweep.scans.map((scan) => {
                const [level, word] = riskWord[String(scan.riskLevel || "low").toLowerCase()] || riskWord.low;
                const cause = triggerCopy[scan.triggerKey];
                const reading = [
                  Number.isFinite(scan.weather?.temperature) ? `${Math.round(scan.weather.temperature)}°C` : null,
                  scan.weather?.condition ? t(...skyWord(scan.weather.condition)).toLowerCase() : null,
                  scan.aqi ? t(`air ${airWords[scan.aqi][0].toLowerCase()} (${scan.aqi}/5)`, `हवा ${airWords[scan.aqi][1]} (${scan.aqi}/5)`, `hawa ${airWords[scan.aqi][2].toLowerCase()} (${scan.aqi}/5)`) : null,
                ].filter(Boolean);
                return (
                  <li key={`${scan.city}-${scan.scannedAt}`}>
                    <h3 className="t-4">{cityName(scan.city, t)}</h3>
                    <span className="level" data-level={level}>
                      {t(...word)}
                    </span>
                    <p className="soft">
                      {cause ? `${t(...cause.name)}${scan.zoneName ? `, ${scan.zoneName}` : ""}. ` : `${t(...(weatherCopy[scan.triggerType] || weatherCopy.none).title)}. `}
                      {reading.join(", ")}
                    </p>
                    <span className="num muted">{t(`${scan.confidence}% sure`, `${scan.confidence}% पक्का`, `${scan.confidence}% sure`)}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className="t-2">{t("What it started", "क्या शुरू हुआ", "Kya shuru hua")}</h2>
            {sweep.claims.length || sweep.payouts.length ? (
              <ul className="rows log-rows">
                {sweep.payouts.slice(0, 6).map((payout) => (
                  <li key={payout.id}>
                    <strong className="num">{payout.payout_id}</strong>
                    <span>{formatCurrency(Number(payout.payout_amount || 0))}</span>
                    <span className="muted">{t("Waiting for a selfie", "सेल्फी का इंतज़ार", "Selfie ka intezaar")}</span>
                  </li>
                ))}
                {sweep.claims.slice(0, 6).map((claim) => (
                  <li key={claim.id}>
                    <strong className="num">{claim.claim_number}</strong>
                    <span className="num">{String(claim.worker_profile_id).slice(0, 8)}</span>
                    <span className="muted">{claim.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="soft">
                {accountsOn
                  ? t("No claims or payouts. Nobody's zone was hit.", "कोई क्लेम या भुगतान नहीं। किसी का ज़ोन प्रभावित नहीं हुआ।", "Koi claim ya payout nahin. Kisi ka zone hit nahin hua.")
                  : t(
                      "Nothing yet. A check starts claims for riders in that zone once rider accounts are connected.",
                      "अभी कुछ नहीं। राइडर खाते जुड़ने पर जांच उस ज़ोन के राइडर्स के क्लेम शुरू करती है।",
                      "Abhi kuch nahin. Rider accounts judne par check us zone ke riders ke claims shuru karta hai.",
                    )}
              </p>
            )}
          </section>
        </>
      ) : sweep.status === "error" ? null : (
        <p className="soft">
          {t(
            "Press “Check the cities now” to read live weather and air in New Delhi, Mumbai and Bengaluru.",
            "नई दिल्ली, मुंबई और बेंगलुरु का लाइव मौसम और हवा देखने के लिए “अभी शहर जांचें” दबाएं।",
            "New Delhi, Mumbai aur Bengaluru ka live mausam aur hawa dekhne ke liye “Abhi shehar check karo” dabao.",
          )}
        </p>
      )}
    </div>
  );
}
