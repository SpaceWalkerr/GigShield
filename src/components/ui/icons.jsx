const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const glyphs = {
  "heavy-rain": (
    <>
      <path fill="currentColor" d="M6.9 14.2a4.1 4.1 0 0 1-.5-8.17A5.6 5.6 0 0 1 17.1 7.2a3.55 3.55 0 0 1 .3 7z" />
      <path {...line} d="m8.2 17.4-1 3.4M12.6 17.4l-1.3 4.4M17 17.4l-1 3.4" />
    </>
  ),
  heatwave: (
    <>
      <circle fill="currentColor" cx="12" cy="12" r="4.7" />
      <path {...line} d="M12 2.3v2M12 19.7v2M2.3 12h2M19.7 12h2M5.1 5.1l1.5 1.5M17.4 17.4l1.5 1.5M18.9 5.1l-1.5 1.5M6.6 17.4l-1.5 1.5" />
    </>
  ),
  "aqi-spike": <path {...line} d="M3 6.5h11M18.3 6.5h2.7M3 12h2.2M9.5 12H21M3 17.5h7.5M14.8 17.5h.01M19 17.5h2" />,
  "platform-outage": (
    <>
      <rect {...line} x="5.4" y="2.4" width="13.2" height="19.2" rx="2.8" />
      <path {...line} d="m9.5 8.2 5 5M14.5 8.2l-5 5M11 17.8h2" />
    </>
  ),
  "curfew-lockdown": (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM6.8 9.9h10.4a1 1 0 0 1 1 1v2.2a1 1 0 0 1-1 1H6.8a1 1 0 0 1-1-1v-2.2a1 1 0 0 1 1-1Z"
    />
  ),
  "local-strike": (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M5.2 2.4h13.6a1.7 1.7 0 0 1 1.7 1.7v7.9a1.7 1.7 0 0 1-1.7 1.7h-5.6v8.1h-2.4v-8.1H5.2A1.7 1.7 0 0 1 3.5 12V4.1a1.7 1.7 0 0 1 1.7-1.7Zm2 3.2v1.8h9.6V5.6Zm0 3.4v1.8h6.2V9Z"
    />
  ),
  "zone-closure": (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M2.4 5.6h19.2v7.6h-2.3V21h-2.5v-7.8H7.2V21H4.7v-7.8H2.4Zm3.4 1.9-2 3.8h3l2-3.8Zm5.6 0-2 3.8h3l2-3.8Zm5.6 0-2 3.8h3l2-3.8Z"
    />
  ),
};

/** The seven things that stop a shift. */
export function TriggerIcon({ id, size = 24, className }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      {glyphs[id] || glyphs["heavy-rain"]}
    </svg>
  );
}

/** GigShield's mark: a tarp the shape of a shield, hung on its rope. */
export function Mark({ size = 34, cloth = "#fff", crease = "rgb(15 95 209 / 0.5)" }) {
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
      <path fill={cloth} d="M5.4 8.8C10 12.6 26 12.6 30.6 8.8v12.4c0 5.4-6.4 9.6-12.6 12.4C11.8 30.8 5.4 26.6 5.4 21.2Z" />
      <path fill="none" stroke={crease} strokeWidth="1.4" d="M18 11.8v21M5.6 20.6h24.8" />
      <path fill="none" stroke="#c4f130" strokeWidth="2.7" d="M0 7.4c9 2 27 2 36 0" />
      <circle cx="5.8" cy="8.5" r="2.9" fill="none" stroke="#c3cdcf" strokeWidth="2.1" />
      <circle cx="30.2" cy="8.5" r="2.9" fill="none" stroke="#c3cdcf" strokeWidth="2.1" />
    </svg>
  );
}

/** CookieByte, the chat helper: a cookie under its own tarp. */
export function CookieByte({ size = 40, talking = false }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className={talking ? "cookie talking" : "cookie"}>
      <circle cx="24" cy="28" r="16.5" fill="#e3b26b" />
      <path d="M38.6 20.4A16.5 16.5 0 0 1 14.6 41.6 16.5 16.5 0 0 0 38.6 20.4Z" fill="#c98f45" />
      <g fill="#5b3413">
        <circle cx="14.6" cy="33.8" r="1.9" />
        <circle cx="31.4" cy="38" r="2.1" />
        <circle cx="35.6" cy="29.6" r="1.6" />
        <circle cx="21" cy="40.6" r="1.4" />
      </g>
      <g className="cookie-eyes" fill="#15201f">
        <rect x="16.6" y="24.6" width="4" height="6.2" rx="2" />
        <rect x="27" y="24.6" width="4" height="6.2" rx="2" />
      </g>
      <path className="cookie-mouth" d="M20.4 34.2c2 1.9 5 1.9 7 0" fill="none" stroke="#15201f" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M4.5 17.5C9 7.5 39 7.5 43.5 17.5c-3 3.4-6.4 3.4-9.7.8-3.2 2.8-6.6 2.8-9.8 0-3.2 2.8-6.6 2.8-9.8 0-3.3 2.6-6.7 2.6-9.7-.8Z" fill="#0f5fd1" />
      <path d="M8.4 14.6C14 9.4 34 9.4 39.6 14.6" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.3" />
      <circle cx="6" cy="16.8" r="2.2" fill="none" stroke="#dfe7e8" strokeWidth="1.6" />
      <circle cx="42" cy="16.8" r="2.2" fill="none" stroke="#dfe7e8" strokeWidth="1.6" />
    </svg>
  );
}
