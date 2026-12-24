import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageCover from "../components/shell/PageCover";
import RainGauge from "../components/ui/RainGauge";
import { TriggerIcon } from "../components/ui/icons";
import { outcomeFor } from "../data/outcomeCopy";
import { triggerCopy } from "../data/triggerCopy";
import { useHydratedSession } from "../hooks/useHydratedSession";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import { getPredictiveAssessments, hydratePredictiveAssessments } from "../utils/predictiveSafetyNet";
import { ago, onDate } from "../utils/when";
import "./forecast/forecast.css";

const signals = [
  ["weather", ["Weather", "मौसम", "Weather"]],
  ["outage", ["App trouble", "ऐप की दिक्कत", "App ki dikkat"]],
  ["traffic", ["Traffic", "ट्रैफिक", "Traffic"]],
  ["regional", ["City alerts", "शहर के अलर्ट", "City alerts"]],
  ["historical", ["Past weeks", "पिछले हफ्ते", "Pichle hafte"]],
];
const sureness = {
  Strong: ["Strong", "मज़बूत", "Strong"],
  Normal: ["Fair", "ठीक", "Theek"],
  Weak: ["Weak", "कमज़ोर", "Weak"],
};

/** Every forecast as a rain gauge. When the water reaches the rope, money goes out early. */
export default function PredictiveHistoryPage() {
  const t = useT();
  const { session } = useHydratedSession();
  const [history, setHistory] = useState(() => getPredictiveAssessments({ limit: 100 }));
  const [cause, setCause] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState("");

  useEffect(() => {
    let alive = true;
    hydratePredictiveAssessments({ workerId: session?.workerId, limit: 100 }).then((items) => {
      if (alive) setHistory(items);
    });
    return () => {
      alive = false;
    };
  }, [session?.workerId]);

  const causes = useMemo(() => [...new Set(history.map((item) => item.triggerId).filter(Boolean))], [history]);
  const nameOf = (item) => (triggerCopy[item.triggerId] ? t(...triggerCopy[item.triggerId].name) : item.triggerLabel || item.triggerId);

  const words = search.trim().toLowerCase();
  const shown = history.filter((item) => {
    if (cause !== "all" && item.triggerId !== cause) return false;
    if (status !== "all" && item.status !== status) return false;
    if (!words) return true;
    const story = outcomeFor(item.status);
    return [nameOf(item), item.triggerLabel, item.reason, item.assessmentId, t(...story.title)].some((text) => String(text || "").toLowerCase().includes(words));
  });
  const open = shown.find((item) => item.assessmentId === picked) || shown[0];
  const story = open ? outcomeFor(open.status) : null;
  const early = history.filter((item) => item.status === "predictive-approved").length;

  return (
    <main>
      <PageCover>
        <h1 className="t-1">{t("Is work about to stop?", "क्या काम रुकने वाला है?", "Kya kaam rukne wala hai?")}</h1>
        <p className="lede">
          {t(
            "Each gauge is one forecast. When the water reaches the rope, part of the payout goes out early.",
            "हर नली एक पूर्वानुमान है। पानी रस्सी तक पहुंचे, तो भुगतान का हिस्सा पहले भेजा जाता है।",
            "Har gauge ek forecast hai. Paani rassi tak pahunche, toh payout ka hissa pehle bheja jaata hai.",
          )}
        </p>
      </PageCover>

      <section className="gauges sky under-hem" aria-label={t("Forecasts", "पूर्वानुमान", "Forecasts")}>
        <span className="rainfall" aria-hidden="true" />
        {shown.length ? (
          <ol className="gauge-shelf">
            {shown.map((item) => (
              <li key={item.assessmentId}>
                <button type="button" aria-pressed={item === open} onClick={() => setPicked(item.assessmentId)}>
                  <strong className="display num">{item.probabilityAdjustedPct}%</strong>
                  <RainGauge level={item.probabilityAdjustedPct} line={item.thresholdPct} />
                  <span className="gauge-name">
                    <TriggerIcon id={item.triggerId} size={22} />
                    {nameOf(item)}
                  </span>
                  <span className="gauge-when">{ago(item.createdAt, t)}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="wrap gauge-none">
            <RainGauge level={8} line={72} />
            <div>
              <h2 className="t-2">
                {history.length ? t("Nothing matches", "कुछ नहीं मिला", "Kuch nahin mila") : t("No forecasts yet", "अभी कोई पूर्वानुमान नहीं", "Abhi koi forecast nahin")}
              </h2>
              {history.length ? (
                <button
                  type="button"
                  className="btn btn-tarp"
                  onClick={() => {
                    setCause("all");
                    setStatus("all");
                    setSearch("");
                  }}
                >
                  {t("Show all forecasts", "सभी पूर्वानुमान दिखाएं", "Saare forecasts dikhao")}
                </button>
              ) : (
                <Link to="/dashboard#stoppage" className="btn btn-tarp">
                  {t("Make a forecast", "पूर्वानुमान बनाएं", "Forecast banao")}
                </Link>
              )}
            </div>
          </div>
        )}
      </section>

      <div className="wrap page-body forecast-body">
        {open ? (
          <section className="forecast-one" aria-live="polite">
            <div>
              <h2 className="t-1">{nameOf(open)}</h2>
              <p className="level t-4" data-level={story.level}>
                {t(...story.title)}
              </p>
              <p className="lede soft">{t(...story.text(open))}</p>
              <dl className="pairs">
                <div>
                  <dt>{t("If it happens, you get", "ऐसा हुआ तो मिलेंगे", "Aisa hua toh milenge")}</dt>
                  <dd>{formatCurrency(open.expectedPayout || 0)}</dd>
                </div>
                <div>
                  <dt>{t("Sent early", "पहले भेजे", "Pehle bheje")}</dt>
                  <dd>{formatCurrency(open.advanceAmount || 0)}</dd>
                </div>
                {sureness[open.confidenceLabel] ? (
                  <div>
                    <dt>{t("Signal", "सिग्नल", "Signal")}</dt>
                    <dd>{t(...sureness[open.confidenceLabel])}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>{t("Made", "बनाया", "Banaya")}</dt>
                  <dd>{onDate(open.createdAt, t, true)}</dd>
                </div>
              </dl>
            </div>

            {open.factors && Object.keys(open.factors).length ? (
              <div className="slab">
                <h3 className="t-3">{t("What filled it", "यह कैसे भरा", "Yeh kaise bhara")}</h3>
                <ul className="signals">
                  {signals.map(([key, name]) => {
                    const pct = Math.round(Math.min(1, Math.max(0, Number(open.factors[key] || 0))) * 100);
                    return (
                      <li key={key}>
                        <span>{t(...name)}</span>
                        <span className="num">{pct}%</span>
                        <div className="meter" style={{ "--p": `${pct}%` }} />
                      </li>
                    );
                  })}
                </ul>
                <p className="small muted">
                  {t(
                    "Traffic and app readings are sample data in this demo.",
                    "इस डेमो में ट्रैफिक और ऐप के आंकड़े नमूना हैं।",
                    "Is demo mein traffic aur app readings sample data hain.",
                  )}
                </p>
              </div>
            ) : null}
          </section>
        ) : null}

        {history.length ? (
          <section className="forecast-find">
            <h2 className="t-3">{t("Find a forecast", "पूर्वानुमान खोजें", "Forecast dhoondo")}</h2>
            <div>
              <label className="field">
                <span>{t("What for", "किसलिए", "Kis liye")}</span>
                <select className="input" value={cause} onChange={(event) => setCause(event.target.value)}>
                  <option value="all">{t("Anything", "कुछ भी", "Kuch bhi")}</option>
                  {causes.map((id) => (
                    <option key={id} value={id}>
                      {triggerCopy[id] ? t(...triggerCopy[id].name) : id}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>{t("Result", "नतीजा", "Result")}</span>
                <select className="input" value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="all">{t("Any result", "कोई भी", "Koi bhi")}</option>
                  <option value="predictive-approved">{t("Reached the rope", "रस्सी तक पहुंचा", "Rassi tak pahuncha")}</option>
                  <option value="predictive-pending">{t("Stayed below", "नीचे रहा", "Neeche raha")}</option>
                </select>
              </label>
              <label className="field">
                <span>{t("Search", "खोजें", "Search")}</span>
                <input
                  type="search"
                  className="input"
                  value={search}
                  placeholder={t("Rain, outage, limit…", "बारिश, ऐप, सीमा…", "Baarish, app, limit…")}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
            </div>
            <p className="soft" role="status">
              {t(
                `Showing ${shown.length} of ${history.length}. ${early} reached the rope.`,
                `${history.length} में से ${shown.length} दिख रहे हैं। ${early} रस्सी तक पहुंचे।`,
                `${history.length} mein se ${shown.length} dikh rahe hain. ${early} rassi tak pahunche.`,
              )}
            </p>
          </section>
        ) : null}
      </div>
    </main>
  );
}
