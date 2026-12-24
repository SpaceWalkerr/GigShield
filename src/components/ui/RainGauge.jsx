import { useId } from "react";

/**
 * A glass rain gauge. The water is how likely a stoppage is; the rope is tied
 * where early money starts.
 */
export default function RainGauge({ level, line, className }) {
  const uid = useId();
  const top = 22;
  const height = 168;
  const y = (pct) => top + height * (1 - Math.min(100, Math.max(0, pct)) / 100);
  const water = y(level);
  const rope = y(line);

  return (
    <svg viewBox="0 0 84 214" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${uid}-in`}>
          <path d="M23 14h38v156a19 19 0 0 1-38 0z" />
        </clipPath>
        <linearGradient id={`${uid}-w`} x2="0" y2="1">
          <stop stopColor="#58a3f5" />
          <stop offset="1" stopColor="#0a3f94" />
        </linearGradient>
      </defs>
      <path d="M23 14h38v156a19 19 0 0 1-38 0z" fill="#fff" opacity=".3" />
      <g clipPath={`url(#${uid}-in)`}>
        <g className="gauge-water" style={{ "--from": `${214 - water}px` }}>
          <path d={`M14 ${water}q14-5 28 0t28 0V214H14z`} fill={`url(#${uid}-w)`} />
          <path d={`M14 ${water}q14-5 28 0t28 0`} fill="none" stroke="#cfe4ff" strokeWidth="2.500" />
        </g>
      </g>
      <g stroke="#15201f" strokeWidth="1.600" opacity=".6">
        {[25, 50, 75].map((pct) => (
          <path key={pct} d={`M50 ${y(pct)}h11`} />
        ))}
        {[12.5, 37.5, 62.5, 87.5].map((pct) => (
          <path key={pct} d={`M55 ${y(pct)}h6`} />
        ))}
      </g>
      <path d="M23 14v156a19 19 0 0 0 38 0V14" fill="none" stroke="#f4f9f9" strokeWidth="4" />
      <path d="M17 13h50" stroke="#f4f9f9" strokeWidth="6" strokeLinecap="round" />
      <path d="M30 24v138" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".55" />
      {/* the rope tied round it */}
      <g fill="none" strokeLinecap="round">
        {[
          ["#4f6d00", 9],
          ["#a9d413", 7],
        ].map(([color, width]) => (
          <path key={color} d={`M20 ${rope}q22 7 44 0M64 ${rope}q8-1 12 8`} stroke={color} strokeWidth={width} />
        ))}
        <path d={`M20 ${rope}q22 7 44 0M64 ${rope}q8-1 12 8`} stroke="#e2ff76" strokeWidth="4.500" strokeDasharray="2.400 4" strokeLinecap="butt" />
      </g>
    </svg>
  );
}
