import { useMemo } from "react";
import { Link } from "react-router-dom";
import CityMap from "../../components/ui/CityMap";
import { cloudFor, zonePlaces } from "../../data/zonePlaces";
import { useT } from "../../hooks/useT";
import { buildIncomeRadar } from "../../utils/incomeRadar";

export default function CityTeaser() {
  const t = useT();
  const radar = useMemo(() => buildIncomeRadar({ city: "Bengaluru", platformCount: 2 }), []);
  const places = useMemo(
    () => radar.zones.map((zone, index) => ({ id: zone.id, ...zonePlaces[index], wet: cloudFor(zone.disruptionScore) })),
    [radar],
  );
  const best = radar.zones.findIndex((zone) => zone.id === radar.safestZone.id);
  const worst = radar.zones.findIndex((zone) => zone.id === radar.highestRiskZone.id);

  const pin = (index, level, note) => (
    <div className="city-pin" data-level={level} data-side={zonePlaces[index].x > 0.72 ? "right" : undefined} style={{ left: `${zonePlaces[index].x * 100}%`, top: `${zonePlaces[index].y * 100}%` }}>
      <span>
        {radar.zones[index].name}
        <small>{note}</small>
      </span>
    </div>
  );

  return (
    <section className="above">
      <CityMap places={places} className="above-map">
        {pin(worst, "stop", t("Rain likely, leave early", "बारिश के आसार, जल्दी निकलें", "Baarish ke aasaar, jaldi niklo"))}
        {pin(best, "go", t("Start here", "यहां से शुरू करें", "Yahan se shuru karo"))}
      </CityMap>
      <div className="above-sheet">
        <div className="above-tarp tarp on-tarp">
        <h2 className="t-1">{t("See where tomorrow stays dry", "देखें कल कहां सूखा रहेगा", "Dekho kal kahan sookha rahega")}</h2>
        <p className="lede">
          {t(
            "Income Radar scores each zone in your city for orders and trouble, so your shift starts in the right place.",
            "इनकम रडार शहर के हर ज़ोन को ऑर्डर और रुकावट के हिसाब से स्कोर देता है, ताकि शिफ्ट सही जगह से शुरू हो।",
            "Income Radar shehar ke har zone ko orders aur rukawat ke hisaab se score deta hai, taaki shift sahi jagah se shuru ho.",
          )}
        </p>
        <Link to="/income-radar" className="btn btn-white">
          {t("Open Income Radar", "इनकम रडार खोलें", "Income Radar kholo")}
        </Link>
        <p className="small">
          {t("Sample scores for Bengaluru.", "बेंगलुरु के नमूना स्कोर।", "Bengaluru ke sample scores.")}
        </p>
        </div>
        <span className="eyelet" aria-hidden="true" />
        <span className="eyelet" aria-hidden="true" />
      </div>
    </section>
  );
}
