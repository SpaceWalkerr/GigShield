import { useMemo } from "react";

function mulberry(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const walls = ["#a9b4b4", "#c0b7a6", "#9fb0b4", "#b7a59a", "#aab39f", "#c6c3b8", "#95a5ab"];
const boards = ["#7c2f2a", "#23464f", "#4a3f63", "#8a6a1d", "#2f5a3c", "#3b4a52"];

/**
 * A market street seen from across the road: shutters, signboards, balconies,
 * water tanks and overhead wires. Drawn from a seed, wide enough to loop.
 */
export default function Street({ seed = 4, width = 1800, closed = false, className }) {
  const shops = useMemo(() => {
    const rnd = mulberry(seed);
    const between = (a, b) => a + (b - a) * rnd();
    const pick = (list) => list[(rnd() * list.length) | 0];
    const list = [];
    let x = 0;
    while (x < width) {
      let w = between(120, 210);
      if (width - x - w < 110) w = width - x;
      const floors = 1 + ((rnd() * 2.6) | 0);
      list.push({
        x, w, floors,
        h: 92 + floors * 62 + between(-6, 14),
        wall: pick(walls),
        board: pick(boards),
        open: rnd() < 0.6,
        tarp: rnd() < 0.5,
        tank: rnd() < 0.6,
        rail: rnd() < 0.5,
        lit: rnd() < 0.5,
        goods: rnd(),
      });
      x += w;
    }
    return list;
  }, [seed, width]);

  const base = 330;
  return (
    <svg viewBox={`0 0 ${width} ${base}`} preserveAspectRatio="xMinYMax meet" className={className} aria-hidden="true">
      {shops.map((shop) => {
        const top = base - shop.h;
        const x1 = shop.x + shop.w;
        const windows = Math.max(2, Math.round(shop.w / 58));
        return (
          <g key={shop.x}>
            <rect x={shop.x} y={top} width={shop.w + 1} height={shop.h} fill={shop.wall} />
            <rect x={shop.x} y={top} width={shop.w + 1} height="7" fill="#fff" opacity=".28" />
            <rect x={x1 - 6} y={top} width="6" height={shop.h} fill="#15201f" opacity=".16" />
            {shop.tank ? (
              <g>
                <rect x={shop.x + shop.w * 0.18} y={top - 25} width="30" height="21" rx="4" fill="#27343a" />
                <rect x={shop.x + shop.w * 0.18 + 9} y={top - 30} width="12" height="6" rx="2" fill="#27343a" />
                <path d={`M${shop.x + shop.w * 0.18 + 3} ${top - 4}v5M${shop.x + shop.w * 0.18 + 27} ${top - 4}v5`} stroke="#27343a" strokeWidth="3" />
              </g>
            ) : (
              <path d={`M${x1 - 26} ${top}v-24M${x1 - 36} ${top - 18}h20M${x1 - 33} ${top - 11}h14`} stroke="#3b4a52" strokeWidth="2" />
            )}
            {Array.from({ length: shop.floors }, (_, f) => (
              <g key={f}>
                {Array.from({ length: windows }, (_, i) => {
                  const gap = shop.w / windows;
                  const wx = shop.x + gap * i + gap / 2 - 13;
                  const wy = top + 16 + f * 62;
                  return (
                    <g key={i}>
                      <rect x={wx} y={wy} width="26" height="32" fill={shop.lit && (i + f) % 3 === 0 ? "#ffdf91" : "#3b4d55"} className={shop.lit && (i + f) % 3 === 0 ? "street-light" : undefined} />
                      <path d={`M${wx + 13} ${wy}v32M${wx - 3} ${wy + 34}h32`} stroke="#e9eeee" strokeOpacity=".7" strokeWidth="2.500" />
                    </g>
                  );
                })}
                {shop.rail ? (
                  <path
                    d={`M${shop.x + 6} ${top + 58 + f * 62}h${shop.w - 14}M${shop.x + 6} ${top + 44 + f * 62}h${shop.w - 14}${Array.from({ length: Math.floor((shop.w - 14) / 9) }, (_, i) => `M${shop.x + 8 + i * 9} ${top + 44 + f * 62}v14`).join("")}`}
                    stroke="#2c393e"
                    strokeOpacity=".62"
                    strokeWidth="1.600"
                    fill="none"
                  />
                ) : null}
              </g>
            ))}
            <rect x={shop.x + 5} y={base - 98} width={shop.w - 10} height="22" fill={shop.board} />
            <path d={`M${shop.x + 16} ${base - 87}h${shop.w * 0.42}M${shop.x + 24 + shop.w * 0.42} ${base - 87}h${shop.w * 0.2}`} stroke="#f3efe2" strokeOpacity=".85" strokeWidth="6" />
            {shop.open && !closed ? (
              <g>
                <rect x={shop.x + 10} y={base - 74} width={shop.w - 20} height="74" fill="#1c292d" />
                <rect x={shop.x + 10} y={base - 74} width={shop.w - 20} height="74" fill="#ffd27a" opacity=".3" className="street-light" />
                {Array.from({ length: Math.floor((shop.w - 34) / 17) }, (_, i) => (
                  <rect key={i} x={shop.x + 17 + i * 17} y={base - 34 - ((i * 7 + shop.goods * 20) % 15)} width="13" height={34 + ((i * 7 + shop.goods * 20) % 15)} fill={boards[(i + ((shop.goods * 6) | 0)) % boards.length]} opacity=".9" />
                ))}
              </g>
            ) : (
              <g>
                <rect x={shop.x + 10} y={base - 74} width={shop.w - 20} height="74" fill="#7f8f94" />
                <path d={Array.from({ length: 9 }, (_, i) => `M${shop.x + 10} ${base - 68 + i * 8}h${shop.w - 20}`).join("")} stroke="#5b6b71" strokeWidth="1.800" />
              </g>
            )}
            {shop.tarp ? (
              <g>
                <path d={`M${shop.x} ${base - 78}h${shop.w}l8 24q${-shop.w / 8} 9 ${-shop.w / 4 - 4} 0t${-shop.w / 4 - 4} 0t${-shop.w / 4 - 4} 0t${-shop.w / 4 - 4} 0z`} fill="#1761d4" />
                <path d={`M${shop.x + shop.w * 0.3} ${base - 78}l-2 27M${shop.x + shop.w * 0.68} ${base - 78}l3 27`} stroke="#8fbdfb" strokeOpacity=".7" strokeWidth="1.800" />
              </g>
            ) : null}
          </g>
        );
      })}
      {/* poles and the tangle of wires */}
      {[260, 860, 1460].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${base}V54M${x - 22} 66h44M${x - 16} 84h32`} stroke="#27343a" strokeWidth="6" fill="none" />
          {[66, 72, 84].map((y, k) => (
            <path key={y} d={`M${x} ${y}q300 ${44 + k * 13 + i * 5} 600 0M${i === 0 ? x : -1000} ${y}q-130 ${30 + k * 9} -260 ${12}`} stroke="#27343a" strokeWidth="1.700" fill="none" />
          ))}
        </g>
      ))}
    </svg>
  );
}
