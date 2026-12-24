import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import IncomeRadarPanel, { TomorrowRows } from "../components/IncomeRadarPanel";
import PageCover from "../components/shell/PageCover";
import Knots from "../components/ui/Knots";
import TarpClose from "../components/ui/TarpClose";
import { useT } from "../hooks/useT";
import { fetchLatestIncomeRadarSnapshot } from "../services/backend/incomeRadarService";
import { buildIncomeRadar } from "../utils/incomeRadar";
import "./radar/radar-page.css";

const cities = [
  { id: "New Delhi", name: ["New Delhi", "नई दिल्ली", "New Delhi"] },
  { id: "Mumbai", name: ["Mumbai", "मुंबई", "Mumbai"] },
  { id: "Bengaluru", name: ["Bengaluru", "बेंगलुरु", "Bengaluru"] },
];

export default function IncomeRadarPage() {
  const t = useT();
  const [city, setCity] = useState("New Delhi");
  const [saved, setSaved] = useState(null);

  const local = useMemo(() => buildIncomeRadar({ city, riskLevel: "Medium", platformCount: 3 }), [city]);

  useEffect(() => {
    let alive = true;
    fetchLatestIncomeRadarSnapshot({ city }).then((next) => {
      if (alive) setSaved(next);
    });
    return () => {
      alive = false;
    };
  }, [city]);

  const live = saved?.city === city ? saved : null;
  const radar = live || local;
  const best = radar.safestZone;
  const worst = radar.highestRiskZone;

  const steps = [
    {
      title: t("Trouble builds", "रुकावट बनती है", "Rukawat banti hai"),
      text: t(`You're in ${worst.name} and the clouds are closing in.`, `आप ${worst.name} में हैं और बादल घिर रहे हैं।`, `Aap ${worst.name} mein ho aur baadal ghir rahe hain.`),
    },
    {
      title: t("You move first", "आप पहले निकलते हैं", "Aap pehle nikalte ho"),
      text: t(`Radar points you to ${best.name}, where orders are steadier.`, `रडार आपको ${best.name} भेजता है, जहां ऑर्डर ज़्यादा लगातार हैं।`, `Radar aapko ${best.name} bhejta hai, jahan orders zyada lagataar hain.`),
    },
    {
      title: t("Still covered", "फिर भी कवर", "Phir bhi cover"),
      text: t("If the trouble follows you, your plan pays the fixed amount.", "रुकावट पीछा करे, तो प्लान तय रकम देता है।", "Rukawat peecha kare, toh plan tay rakam deta hai."),
    },
  ];

  return (
    <main className="radar-page">
      <PageCover className="radar-cover">
        <div className="radar-top">
          <div>
            <h1 className="t-1">{t("Income Radar", "इनकम रडार", "Income Radar")}</h1>
            <p className="lede">{t("Where to start, and when to leave.", "कहां से शुरू करें, और कब निकलें।", "Kahan se shuru karein, aur kab niklein.")}</p>
          </div>
          <div className="seg" role="group" aria-label={t("City", "शहर", "Shehar")}>
            {cities.map((entry) => (
              <button key={entry.id} type="button" aria-pressed={entry.id === city} onClick={() => setCity(entry.id)}>
                {t(...entry.name)}
              </button>
            ))}
          </div>
        </div>
      </PageCover>

      <IncomeRadarPanel key={city} radar={radar} className="radar-full" />
      <p className="wrap small muted radar-note">
        {live
          ? t("From your last saved radar.", "आपके पिछले सेव किए रडार से।", "Aapke pichle saved radar se.")
          : t(
              "Sample scores to show how it works. The map is a drawing, not real streets.",
              "ये नमूना स्कोर हैं। मैप एक चित्र है, असली सड़कें नहीं।",
              "Yeh sample scores hain. Map ek drawing hai, asli sadkein nahin.",
            )}
      </p>

      <section className="wrap radar-tomorrow">
        <h2 className="t-1">{t("Tomorrow, zone by zone", "कल, ज़ोन दर ज़ोन", "Kal, zone by zone")}</h2>
        <TomorrowRows radar={radar} />
      </section>

      <section className="steps sky">
        <div className="wrap">
          <div className="steps-head">
            <h2 className="t-1">{t("Move before the money stops", "कमाई रुकने से पहले निकलें", "Kamai rukne se pehle niklo")}</h2>
            <Link to="/community-heatmap" className="link">
              {t("See what riders are reporting", "देखें राइडर क्या बता रहे हैं", "Dekho riders kya bata rahe hain")}
            </Link>
          </div>
          <Knots steps={steps} />
        </div>
      </section>

      <TarpClose title={t("Radar helps you dodge. Cover pays when you can't.", "रडार बचाता है। न बचें तो कवर देता है।", "Radar bachata hai. Na bacho toh cover deta hai.")} />
    </main>
  );
}
