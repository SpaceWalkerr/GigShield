import { useState } from "react";
import { Link } from "react-router-dom";
import { outcomeFor } from "../../data/outcomeCopy";
import { triggerCopy } from "../../data/triggerCopy";
import { useT } from "../../hooks/useT";
import { ago } from "../../utils/when";
import { policyPresets } from "./useDashboard";

const risks = [
  ["Low", ["Low risk", "कम जोखिम", "Low risk"]],
  ["Medium", ["Medium risk", "मध्यम जोखिम", "Medium risk"]],
  ["High", ["High risk", "ज़्यादा जोखिम", "High risk"]],
];
const presets = [
  ["conservative", ["Careful", "सावधान", "Careful"]],
  ["balanced", ["Balanced", "संतुलित", "Balanced"]],
  ["aggressive", ["Generous", "उदार", "Generous"]],
];

/** How likely, against the line where early money starts. */
export function ChanceMeter({ forecast }) {
  const t = useT();
  const story = outcomeFor(forecast.status);
  return (
    <div className="chance" data-level={story.level} style={{ "--p": `${forecast.probabilityAdjustedPct}%`, "--line": `${forecast.thresholdPct}%` }}>
      <div className="meter" />
      <i aria-hidden="true" />
      <p className="small">
        <span className="num">{t(`${forecast.probabilityAdjustedPct}% likely`, `${forecast.probabilityAdjustedPct}% संभावना`, `${forecast.probabilityAdjustedPct}% chance`)}</span>
        <span className="num">{t(`pays early from ${forecast.thresholdPct}%`, `${forecast.thresholdPct}% से पहले भुगतान`, `${forecast.thresholdPct}% se early money`)}</span>
      </p>
    </div>
  );
}

export default function ForecastTab({ dash }) {
  const t = useT();
  const { forecasts, latestForecast, policyControls, syncStatus } = dash;
  const { draft, savedAt, change, preset, save, reset } = policyControls;
  const [justSaved, setJustSaved] = useState(false);
  const story = latestForecast ? outcomeFor(latestForecast.status) : null;
  const matching = presets.find(([key]) =>
    ["riskThreshold", "advanceRatioByRisk"].every((section) => risks.every(([risk]) => policyPresets[key][section][risk] === draft[section][risk])),
  )?.[0];

  const numbers = (section, legend, min, max) => (
    <fieldset className="rule-row">
      <legend>{legend}</legend>
      {risks.map(([risk, name]) => (
        <label key={risk} className="field">
          <span className="small">{t(...name)}</span>
          <span className="percent">
            <input
              type="number"
              inputMode="numeric"
              className="input num"
              min={min}
              max={max}
              step="1"
              value={draft[section][risk]}
              onChange={(event) => {
                setJustSaved(false);
                change(section, risk, event.target.value);
              }}
            />
          </span>
        </label>
      ))}
    </fieldset>
  );

  return (
    <div className="tab-split">
      <div>
        {latestForecast ? (
          <>
            <h3 className="t-2">{t(...(triggerCopy[latestForecast.triggerId]?.name ?? [latestForecast.triggerLabel]))}</h3>
            <p className="level forecast-word" data-level={story.level}>
              {t(...story.title)}
            </p>
            <p className="soft">{t(...story.text(latestForecast))}</p>
            <ChanceMeter forecast={latestForecast} />
            {forecasts.length > 1 ? (
              <ul className="rows">
                {forecasts.slice(1).map((item) => (
                  <li key={item.assessmentId} className="forecast-row">
                    <strong>{t(...(triggerCopy[item.triggerId]?.name ?? [item.triggerLabel]))}</strong>
                    <span className="level num" data-level={outcomeFor(item.status).level}>
                      {item.probabilityAdjustedPct}%
                    </span>
                    <span className="muted">{ago(item.createdAt, t)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <Link to="/predictive-history" className="link">
              {t("All forecasts", "सभी पूर्वानुमान", "Saare forecasts")}
            </Link>
          </>
        ) : (
          <>
            <h3 className="t-2">{t("No forecast yet", "अभी कोई पूर्वानुमान नहीं", "Abhi koi forecast nahin")}</h3>
            <p className="soft">
              {t(
                "Pick something above and tap “How likely is it?”. If the chance is high enough, part of the payout can be sent before work stops.",
                "ऊपर कुछ चुनें और “कितनी संभावना है?” दबाएं। संभावना काफ़ी हो तो काम रुकने से पहले भुगतान का हिस्सा भेजा जा सकता है।",
                "Upar kuch chuno aur “Kitna chance hai?” dabao. Chance kaafi ho toh kaam rukne se pehle payout ka hissa bheja ja sakta hai.",
              )}
            </p>
            <a href="#stoppage" className="btn btn-tarp">
              {t("Make a forecast", "पूर्वानुमान बनाएं", "Forecast banao")}
            </a>
          </>
        )}
        <p className="small muted tab-foot">
          {t(
            "Forecasts here use sample traffic and app signals.",
            "यहां के पूर्वानुमान नमूना ट्रैफिक और ऐप सिग्नल से बनते हैं।",
            "Yahan ke forecasts sample traffic aur app signals se bante hain.",
          )}{" "}
          {syncStatus === "synced"
            ? t("Your last one was saved to your account.", "पिछला आपके खाते में सेव हुआ।", "Pichla aapke account mein save hua.")
            : syncStatus === "fallback"
              ? t("Your last one could only be saved on this phone.", "पिछला सिर्फ इस फ़ोन में सेव हो सका।", "Pichla sirf is phone mein save ho saka.")
              : syncStatus === "local-only"
                ? t("They're saved on this device.", "ये इसी डिवाइस में सेव होते हैं।", "Yeh isi device mein save hote hain.")
                : null}
        </p>
      </div>

      <form
        className="slab rules"
        onSubmit={(event) => {
          event.preventDefault();
          save();
          setJustSaved(true);
        }}
      >
        <h3 className="t-3">{t("When early money starts", "पहले भुगतान कब शुरू हो", "Early money kab shuru ho")}</h3>
        <div className="seg" role="group" aria-label={t("Quick settings", "तेज़ सेटिंग", "Quick settings")}>
          {presets.map(([key, name]) => (
            <button
              key={key}
              type="button"
              aria-pressed={matching === key}
              onClick={() => {
                setJustSaved(false);
                preset(key);
              }}
            >
              {t(...name)}
            </button>
          ))}
        </div>
        {numbers("riskThreshold", t("Chance needed", "कितनी संभावना चाहिए", "Kitna chance chahiye"), 40, 99)}
        {numbers("advanceRatioByRisk", t("Share of the payout sent early", "पहले भेजा जाने वाला हिस्सा", "Pehle bheja jaane wala hissa"), 5, 50)}
        <div className="rules-end">
          <button type="submit" className="btn btn-tarp">
            {t("Save", "सेव करें", "Save")}
          </button>
          <button
            type="button"
            className="link"
            onClick={() => {
              reset();
              setJustSaved(true);
            }}
          >
            {t("Reset", "रीसेट", "Reset")}
          </button>
          <span className="small muted" role="status">
            {savedAt
              ? justSaved
                ? t("Saved", "सेव हो गया", "Save ho gaya")
                : t(`Saved ${ago(savedAt, t)}`, `${ago(savedAt, t)} सेव किया`, `${ago(savedAt, t)} save kiya`)
              : t("Using the standard settings", "सामान्य सेटिंग चालू है", "Normal settings chalu hain")}
          </span>
        </div>
      </form>
    </div>
  );
}
