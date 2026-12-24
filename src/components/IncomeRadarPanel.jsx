import { useMemo, useState } from "react";
import CityMap from "./ui/CityMap";
import { niceWindow, outlookFor, windowStart, zoneAdvice, zoneTrouble } from "../data/zoneCopy";
import { cloudFor, zonePlaces } from "../data/zonePlaces";
import { useT } from "../hooks/useT";
import "./radar.css";

const seeds = { "New Delhi": 7, Mumbai: 21, Bengaluru: 34 };

/**
 * The city from above with one pin per zone. Heavier trouble means heavier
 * cloud. Pick a pin and the camera leans in.
 */
export default function IncomeRadarPanel({ radar, className = "", underHem = false, children }) {
  const t = useT();
  const [chosen, setChosen] = useState(null);

  const places = useMemo(
    () => (radar?.zones ?? []).map((zone, index) => ({ id: zone.id, ...zonePlaces[index % zonePlaces.length], wet: cloudFor(zone.disruptionScore) })),
    [radar],
  );
  if (!radar) return null;

  const zone = radar.zones.find((entry) => entry.id === chosen) ?? radar.zones.find((entry) => entry.id === radar.safestZone.id) ?? radar.zones[0];
  const spot = places.find((place) => place.id === zone.id);
  const role = (id) =>
    id === radar.safestZone.id
      ? { level: "go", text: t("Start here", "यहां से शुरू करें", "Yahan se shuru karo") }
      : id === radar.highestRiskZone.id
        ? { level: "stop", text: t("Leave early", "जल्दी निकलें", "Jaldi niklo") }
        : null;

  const meter = (label, value, fill) => (
    <div>
      <div className="radar-label">
        <span>{label}</span>
        <strong className="num">{value}</strong>
      </div>
      <div className="meter" style={{ "--p": `${value}%`, "--f": fill }} />
    </div>
  );

  return (
    <div className={`radar ${className}`}>
      <CityMap places={places} focus={chosen ? spot : null} zoom={1.14} seed={seeds[radar.city] ?? 7} className={underHem ? "radar-map under-hem" : "radar-map"}>
        {radar.zones.map((entry, index) => {
          const tag = role(entry.id);
          return (
            <button
              key={entry.id}
              type="button"
              className="city-pin"
              data-level={tag?.level}
              data-side={places[index].x > 0.72 ? "right" : undefined}
              aria-pressed={entry.id === zone.id}
              style={{ left: `${places[index].x * 100}%`, top: `${places[index].y * 100}%` }}
              onClick={() => setChosen(entry.id)}
            >
              <span>
                {entry.name}
                {tag ? <small>{tag.text}</small> : null}
              </span>
            </button>
          );
        })}
      </CityMap>

      <div className="over-card radar-card" aria-live="polite">
        {children}
        <div>
          <h2 className="t-2">{zone.name}</h2>
          <p className="soft">{t(...zoneAdvice(zone))}</p>
        </div>
        <div className="radar-meters">
          {meter(t("Income safety", "कमाई की सुरक्षा", "Kamai ki suraksha"), zone.incomeSafetyScore, "var(--go-fill)")}
          {meter(t("Trouble", "रुकावट", "Rukawat"), zone.disruptionScore, zone.disruptionScore >= 72 ? "var(--stop-fill)" : zone.disruptionScore >= 56 ? "var(--warn-fill)" : "var(--watch-fill)")}
        </div>
        <dl className="pairs">
          <div>
            <dt>{t("Best hours", "सबसे अच्छे घंटे", "Best ghante")}</dt>
            <dd>{niceWindow(zone.earningWindow)}</dd>
          </div>
          <div>
            <dt>{t("Cover matters most", "कवर सबसे ज़रूरी", "Cover sabse zaroori")}</dt>
            <dd>{niceWindow(zone.protectionWindow)}</dd>
          </div>
          <div>
            <dt>{t("Usual trouble", "आम रुकावट", "Aam rukawat")}</dt>
            <dd>{zoneTrouble[zone.disruptionTag] ? t(...zoneTrouble[zone.disruptionTag]) : zone.disruptionTag}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/** Tomorrow, one row per zone. */
export function TomorrowRows({ radar }) {
  const t = useT();
  return (
    <ul className="rows tomorrow">
      {radar.tomorrowOutlook.map((item, index) => {
        const zone = radar.zones[index] ?? {};
        const outlook = outlookFor(item.riskScore);
        const move = {
          stop: t(
            `Start early and be out before ${windowStart(zone.protectionWindow)}.`,
            `जल्दी शुरू करें और ${windowStart(zone.protectionWindow)} से पहले निकल जाएं।`,
            `Jaldi shuru karo aur ${windowStart(zone.protectionWindow)} se pehle nikal jao.`,
          ),
          watch: t(
            `Stay ready to move, and keep cover on from ${windowStart(zone.protectionWindow)}.`,
            `निकलने को तैयार रहें, और ${windowStart(zone.protectionWindow)} से कवर चालू रखें।`,
            `Nikalne ko taiyaar raho, aur ${windowStart(zone.protectionWindow)} se cover chalu rakho.`,
          ),
          go: t(
            `A steady base, best from ${niceWindow(zone.earningWindow)}.`,
            `भरोसेमंद जगह, सबसे अच्छा समय ${niceWindow(zone.earningWindow)}।`,
            `Bharosemand jagah, best time ${niceWindow(zone.earningWindow)}.`,
          ),
        }[outlook.level];
        return (
          <li key={item.id}>
            <h3 className="t-3">{item.zone}</h3>
            <p className="level" data-level={outlook.level}>
              {t(...outlook.text)} <span className="num">{item.riskScore}</span>
            </p>
            <p className="soft">{move}</p>
          </li>
        );
      })}
    </ul>
  );
}
