import { useT } from "../../hooks/useT";

/** "07:00 - 22:00" to [7, 22]; "24 x 7" to [0, 24]. */
// eslint-disable-next-line react-refresh/only-export-components
export function coverHours(text) {
  const match = String(text).match(/(\d{1,2}):\d{2}\s*-\s*(\d{1,2}):\d{2}/);
  return match ? [Number(match[1]), Number(match[2])] : [0, 24];
}

// eslint-disable-next-line react-refresh/only-export-components
export function clock(hour) {
  const h = hour % 24;
  return `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
}

/**
 * One whole day, midnight to midnight, with the tarp pulled over the hours a
 * plan pays for.
 */
export default function DayStrip({ hours, ticks = true, now = null }) {
  const t = useT();
  const [from, to] = coverHours(hours);
  const left = (from / 24) * 100;
  const width = ((to - from) / 24) * 100;
  const label =
    to - from === 24
      ? t("Covered all day and night", "दिन-रात कवर", "Din-raat cover")
      : t(`Covered from ${clock(from)} to ${clock(to)}`, `${clock(from)} से ${clock(to)} तक कवर`, `${clock(from)} se ${clock(to)} tak cover`);

  return (
    <div className="day" role="img" aria-label={label}>
      <div className="day-sky">
        <div className="day-rope rope" />
        <div className="day-tarp" style={{ left: `${left}%`, width: `${width}%` }}>
          <span />
        </div>
        {now === null ? null : <i className="day-now" style={{ left: `${(now / 24) * 100}%` }} />}
      </div>
      {ticks ? (
        <div className="day-ticks" aria-hidden="true">
          {[0, 6, 12, 18, 24].map((hour) => (
            <span key={hour}>{clock(hour)}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
