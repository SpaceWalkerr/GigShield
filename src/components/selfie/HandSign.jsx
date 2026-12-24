import { gestureByKey } from "./gestures";

const skin = "#c0835a";
const shade = "#8f5836";
const coat = "#c4f130";
const coatShade = "#94bd0c";

/* where each finger grows from, and how far it reaches */
const roots = [
  { x: 79, tip: 44 },
  { x: 100, tip: 30 },
  { x: 122, tip: 41 },
  { x: 142, tip: 66 },
];

function Finger({ d, width = 21 }) {
  return (
    <>
      <path d={d} stroke={shade} strokeWidth={width + 4} />
      <path d={d} stroke={skin} strokeWidth={width} />
    </>
  );
}

function Cuff() {
  return (
    <>
      <path d="M78 214h64l6 46H72z" fill={coat} />
      <path d="M126 214h16l6 46h-26z" fill={coatShade} />
      <path d="M76 226h68" stroke={coatShade} strokeWidth="4" fill="none" />
    </>
  );
}

/** A hand in a raincoat sleeve showing one of the signs we can check. */
export default function HandSign({ sign, className }) {
  const { fingers = [0, 0, 1, 1, 1], side, ring } = gestureByKey[sign] || gestureByKey.open_palm;

  if (side) {
    return (
      <svg viewBox="0 0 220 260" className={className} aria-hidden="true">
        <Cuff />
        <path d="M86 216v-60h56v60z" fill={skin} />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Finger d="M84 132C78 106 88 84 92 54" width={25} />
          <rect x="70" y="104" width="82" height="96" rx="26" fill={skin} stroke={shade} strokeWidth="2" />
          {[118, 141, 164, 186].map((y) => (
            <Finger key={y} d={`M112 ${y}h38`} width={19} />
          ))}
          <path d="M86 128c4 8 14 10 22 6" stroke={shade} strokeWidth="3" />
        </g>
      </svg>
    );
  }

  const [thumb, ...rest] = fingers;
  return (
    <svg viewBox="0 0 220 260" className={className} aria-hidden="true">
      <Cuff />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {rest.map((up, i) => (up && !(ring && i === 0) ? <Finger key={i} d={`M${roots[i].x} 132C${roots[i].x} 100 ${roots[i].x + (i - 1.4) * 5} 80 ${roots[i].x + (i - 1.4) * 8} ${roots[i].tip}`} /> : null))}
        {thumb ? <Finger d="M78 178C58 168 42 150 30 124" width={24} /> : null}
        {ring ? (
          <>
            <Finger d="M84 186C54 176 36 150 37 122" width={24} />
            <Finger d="M82 136C78 104 54 92 38 116" />
          </>
        ) : null}
        <path d="M66 126c0-9 7-14 15-14h60c9 0 14 6 14 14l-3 60c-1 20-14 32-40 32s-41-13-43-34z" fill={skin} stroke={shade} strokeWidth="2" />
        {rest.map((up, i) => (up || (ring && i === 0) ? null : <Finger key={i} d={`M${roots[i].x} 122v26`} width={20} />))}
        {!thumb && !ring ? <Finger d={rest.some(Boolean) ? "M76 184C86 174 104 170 122 166" : "M72 176C84 168 102 166 120 164"} width={22} /> : null}
        {thumb ? <path d="M84 176c12-6 18-18 18-32" stroke={shade} strokeWidth="2.500" opacity=".7" /> : null}
      </g>
    </svg>
  );
}
