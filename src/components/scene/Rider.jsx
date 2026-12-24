/** A delivery rider on a scooty, in a raincoat. Faces right; the ground is at y=246. */
export default function Rider({ parked = false, className }) {
  const body = "#eef2f2";
  const shade = "#c3cdcf";
  const ink = "#15201f";
  const coat = "#c4f130";
  const coatShade = "#94bd0c";

  const wheel = (cx) => (
    <g className={parked ? undefined : "wheel"} style={{ transformOrigin: `${cx}px 214px` }}>
      <circle cx={cx} cy="214" r="26.5" fill="#39474b" stroke={ink} strokeWidth="11" />
      <circle cx={cx} cy="214" r="17" fill="#8b9a9e" />
      <path d={`M${cx} 199v30M${cx - 13} 206.500l26 15M${cx - 13} 221.500l26-15`} stroke="#55656b" strokeWidth="3.500" />
      <circle cx={cx} cy="214" r="5.500" fill={ink} />
    </g>
  );

  return (
    <svg viewBox="0 0 360 252" className={className} aria-hidden="true">
      <ellipse cx="180" cy="245" rx="146" ry="6" fill="#0c1a20" opacity=".38" />
      {/* far arm and leg */}
      <path d="M160 92c14 12 32 12 56 1" fill="none" stroke={coatShade} strokeWidth="15" strokeLinecap="round" />
      <path d="M140 138l52 6 2 44" fill="none" stroke="#223034" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />

      {wheel(80)}
      {wheel(280)}

      {/* fork and front mudguard */}
      <path d="M252 104l27 108" stroke="#55656b" strokeWidth="9" strokeLinecap="round" />
      <path d="M246 199c4-18 18-29 36-29 14 0 25 6 31 17l-9 5c-6-8-13-11-23-11-13 0-22 8-25 21z" fill={body} />
      {/* rear body */}
      <path d="M36 156c6-15 30-23 62-23h58c11 0 16 8 16 20 0 24-8 44-26 49h-26c-1-23-18-40-40-40-15 0-28 8-35 20-7-6-12-15-9-26z" fill={body} />
      <path d="M36 156c-3 11 2 20 9 26 7-12 20-20 35-20 22 0 39 17 40 40h26c9-3 15-9 19-17-20 5-34 1-46-11-14-14-52-26-83-18z" fill={shade} />
      <path d="M33 157l-9-3v13l11 4z" fill="#d3352a" />
      {/* floor and apron */}
      <path d="M142 190h92v12h-96z" fill="#39474b" />
      <path d="M236 88c12-4 23 3 24 15l-3 58c-1 25-12 41-33 41h-14c19-15 24-61 16-106z" fill={body} />
      <path d="M226 96c8 45 3 91-16 106h9c17-18 22-58 16-114z" fill={shade} />
      <path d="M247 88h15c8 0 13 6 13 13v5h-26z" fill="#39474b" />
      <path d="M263 90c7 1 12 6 12 12v4h-10z" fill="#fff6cf" />
      <path d="M249 92l-9-24" stroke={ink} strokeWidth="8" strokeLinecap="round" />
      <path d="M241 66l13-23" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="256" cy="38" rx="8.500" ry="6" fill="#39474b" transform="rotate(-24 256 38)" />
      <path d="M222 74l24-7" stroke={ink} strokeWidth="9" strokeLinecap="round" />
      {/* seat */}
      <path d="M50 136c18-10 78-12 116-6 8 2 8 12-2 14-34 5-82 6-108 4-9-1-12-8-6-12z" fill={ink} />

      {/* delivery box */}
      <g transform="translate(22 48)">
        <path d="M3 9C3 4 6 1 11 1h63c5 0 8 3 8 8v68c0 5-3 8-8 8H11c-5 0-8-3-8-8z" fill="#0f5fd1" />
        <path d="M58 1h16c5 0 8 3 8 8v68c0 5-3 8-8 8H58z" fill="#0a3f94" />
        <path d="M3 20h79" stroke="#fff" strokeOpacity=".45" strokeWidth="2.500" />
        <path d="M14 36c8 6 24 6 32 0v14c0 9-8 15-16 19-8-4-16-10-16-19z" fill="#fff" />
        <path d="M9 34c12 4 30 4 42 0" stroke={coat} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>

      {/* near leg */}
      <path d="M128 140l62 4" stroke="#39474b" strokeWidth="25" strokeLinecap="round" />
      <path d="M190 146l-5 40" stroke="#39474b" strokeWidth="20" strokeLinecap="round" />
      <path d="M173 184h22c10 0 17 4 18 9 0 3-2 5-6 5h-34z" fill={ink} />
      {/* raincoat */}
      <path d="M108 142c-6-32 6-64 30-76 14-6 32 0 37 14 5 16 0 44-6 66-20 6-46 4-61-4z" fill={coat} />
      <path d="M108 142c-6-32 6-64 30-76-9 21-13 49-6 80-9 0-18-1-24-4z" fill={coatShade} />
      <path d="M156 91c8 24 30 26 66-14" fill="none" stroke={coat} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M160 101c10 14 28 13 52-9" fill="none" stroke={coatShade} strokeWidth="4" strokeLinecap="round" />
      <circle cx="226" cy="74" r="9" fill={ink} />
      {/* helmet */}
      <path d="M144 66h26l-3 12h-22z" fill={coatShade} />
      <path d="M131 40c0-18 13-31 31-31 17 0 29 12 30 28 1 9-1 20-6 27-3 4-8 6-14 6h-22c-12 0-19-14-19-30z" fill="#1d2a2c" />
      <path d="M163 27h26c2 5 3 10 3 15 0 4 0 8-1 11h-22c-9 0-14-6-14-13s4-13 8-13z" fill="#8fb7dc" />
      <path d="M166 31h14l-9 18h-3c-5 0-8-4-8-9s2-9 6-9z" fill="#dcecfb" />
      <path d="M136 28c4-9 12-14 22-15" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
