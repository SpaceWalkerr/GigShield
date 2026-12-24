/*
 * An Indian city from above, drawn in code.
 *
 * drawCity()  paints the ground, roads, roofs, water tanks, trees and tarps
 *             once onto a still canvas.
 * mountAir()  animates what moves over it: traffic, clouds, their shadows
 *             and the rain. The clouds sit where the data says it is bad.
 */

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TILT = -0.2;
const roofs = ["#b7b5ab", "#a8a9a4", "#c5c0b2", "#9b9f9c", "#aeb2ae", "#cbb79c", "#b99a86", "#a6b6b3", "#bfa7a2", "#93a2af", "#c9c6bd", "#8e938f"];
const cloths = ["#d14b3d", "#f0c33c", "#ffffff", "#3f8f6b", "#c65a9b", "#3c6fc4"];

export function drawCity(canvas, { width, height, scale = 1, seed = 7, tarps = 0.14 }) {
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const c = canvas.getContext("2d");
  if (!c) return { roads: [] };
  const rnd = mulberry(seed);
  const between = (a, b) => a + (b - a) * rnd();
  const pick = (list) => list[(rnd() * list.length) | 0];

  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.fillStyle = "#4b585d";
  c.fillRect(0, 0, width, height);
  c.translate(width / 2, height / 2);
  c.rotate(TILT);

  const reach = Math.hypot(width, height) / 2 + 30;
  const roads = [];
  const leaves = [];
  const parks = [];
  const gaps = [25, 17, 12, 9, 6, 3.5, 2.6, 2, 1.6, 1.4];

  const split = (x, y, w, h, depth) => {
    const area = w * h;
    if (depth > 3 && area < 26000 && area > 5200 && rnd() < 0.036) {
      parks.push({ x, y, w, h, ground: rnd() < 0.34 });
      return;
    }
    if (depth > 4 && (area < between(700, 2500) || Math.min(w, h) < 17)) {
      leaves.push({ x, y, w, h });
      return;
    }
    const gap = gaps[Math.min(depth, gaps.length - 1)];
    const across = w > h * between(0.85, 1.2);
    const cut = between(0.36, 0.64);
    if (across) {
      const at = x + w * cut;
      if (depth < 4) roads.push({ vertical: true, at, from: y, to: y + h, width: gap });
      split(x, y, at - gap / 2 - x, h, depth + 1);
      split(at + gap / 2, y, x + w - at - gap / 2, h, depth + 1);
    } else {
      const at = y + h * cut;
      if (depth < 4) roads.push({ vertical: false, at, from: x, to: x + w, width: gap });
      split(x, y, w, at - gap / 2 - y, depth + 1);
      split(x, at + gap / 2, w, y + h - at - gap / 2, depth + 1);
    }
  };
  split(-reach, -reach, reach * 2, reach * 2, 0);

  // wet asphalt and lane paint
  roads.forEach((road) => {
    const rect = (offset, wide) =>
      road.vertical ? [road.at - wide / 2 + offset, road.from, wide, road.to - road.from] : [road.from, road.at - wide / 2 + offset, road.to - road.from, wide];
    c.fillStyle = "#566469";
    c.fillRect(...rect(0, road.width));
    c.fillStyle = "rgba(190,205,210,.13)";
    c.fillRect(...rect(road.width * 0.16, road.width * 0.12));
    if (road.width > 11) {
      c.strokeStyle = "rgba(236,226,176,.62)";
      c.lineWidth = 1;
      c.setLineDash([7, 7]);
      c.beginPath();
      if (road.vertical) {
        c.moveTo(road.at, road.from);
        c.lineTo(road.at, road.to);
      } else {
        c.moveTo(road.from, road.at);
        c.lineTo(road.to, road.at);
      }
      c.stroke();
      c.setLineDash([]);
    }
  });

  const tree = (x, y, r) => {
    c.fillStyle = "rgba(20,34,34,.36)";
    c.beginPath();
    c.arc(x + r * 0.45, y + r * 0.5, r, 0, 7);
    c.fill();
    c.fillStyle = pick(["#4a6b45", "#547a4b", "#41613f", "#5f8650"]);
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.fillStyle = "rgba(176,205,132,.34)";
    c.beginPath();
    c.arc(x - r * 0.28, y - r * 0.32, r * 0.55, 0, 7);
    c.fill();
  };

  parks.forEach((park) => {
    c.fillStyle = park.ground ? "#8a9a62" : "#6d8a57";
    c.fillRect(park.x, park.y, park.w, park.h);
    if (park.ground) {
      // every maidan has a cricket pitch
      c.fillStyle = "#9aa86f";
      c.beginPath();
      c.ellipse(park.x + park.w / 2, park.y + park.h / 2, park.w * 0.42, park.h * 0.42, 0, 0, 7);
      c.fill();
      c.fillStyle = "#cdbf95";
      c.fillRect(park.x + park.w / 2 - 3, park.y + park.h / 2 - 11, 6, 22);
    } else {
      c.strokeStyle = "#a9a78f";
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(park.x + park.w / 2, park.y + park.h / 2, park.w * 0.3, park.h * 0.3, 0, 0, 7);
      c.stroke();
    }
    const count = Math.round((park.w + park.h) / (park.ground ? 13 : 8));
    for (let i = 0; i < count; i += 1) {
      const side = rnd();
      const along = rnd();
      const inset = between(3, park.ground ? 7 : 16);
      const x = side < 0.25 ? park.x + inset : side < 0.5 ? park.x + park.w - inset : park.x + along * park.w;
      const y = side < 0.5 ? park.y + along * park.h : side < 0.75 ? park.y + inset : park.y + park.h - inset;
      tree(x, y, between(3.5, 7.5));
    }
  });

  // street trees
  roads
    .filter((road) => road.width > 11)
    .forEach((road) => {
      for (let at = road.from + 8; at < road.to; at += between(16, 48)) {
        if (rnd() < 0.4) continue;
        const off = (road.width / 2 + 1) * (rnd() < 0.5 ? -1 : 1);
        if (road.vertical) tree(road.at + off, at, between(2.6, 4.8));
        else tree(at, road.at + off, between(2.6, 4.8));
      }
    });

  leaves.sort((a, b) => a.y + a.h - (b.y + b.h));
  leaves.forEach((leaf) => {
    leaf.tall = between(3, 10) + (rnd() < 0.08 ? 10 : 0);
    c.fillStyle = "rgba(18,30,34,.42)";
    c.beginPath();
    c.moveTo(leaf.x + leaf.w, leaf.y);
    c.lineTo(leaf.x + leaf.w + leaf.tall * 0.75, leaf.y + leaf.tall * 0.4);
    c.lineTo(leaf.x + leaf.w + leaf.tall * 0.75, leaf.y + leaf.h + leaf.tall * 0.55);
    c.lineTo(leaf.x + leaf.tall * 0.4, leaf.y + leaf.h + leaf.tall * 0.55);
    c.lineTo(leaf.x, leaf.y + leaf.h);
    c.fill();
  });

  leaves.forEach((leaf) => {
    const { tall, w, h } = leaf;
    const x = leaf.x - tall * 0.12;
    const y = leaf.y - tall * 0.5;
    const tin = rnd() < 0.14;
    const colour = tin ? pick(["#8fa0a8", "#7d9bb0", "#a58a74", "#9aa7a5"]) : pick(roofs);
    c.fillStyle = colour;
    c.fillRect(leaf.x, leaf.y + h - 1, w, 1);
    c.fillStyle = "rgba(20,30,34,.55)";
    c.fillRect(x, y + h, w, tall * 0.5);
    c.fillStyle = colour;
    c.fillRect(x, y, w, h);
    if (tin) {
      c.strokeStyle = "rgba(20,30,34,.16)";
      c.lineWidth = 0.7;
      c.beginPath();
      for (let i = 2.5; i < w; i += 2.5) {
        c.moveTo(x + i, y);
        c.lineTo(x + i, y + h);
      }
      c.stroke();
    } else {
      c.strokeStyle = "rgba(255,255,255,.34)";
      c.lineWidth = 1.1;
      c.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
      c.fillStyle = "rgba(20,30,34,.10)";
      c.fillRect(x + 1.6, y + 1.6, w - 3.2, 1.4);
      // damp patches
      if (rnd() < 0.5) {
        c.fillStyle = "rgba(38,54,58,.13)";
        c.beginPath();
        c.ellipse(x + between(0.25, 0.75) * w, y + between(0.3, 0.8) * h, w * 0.26, h * 0.18, rnd() * 3, 0, 7);
        c.fill();
      }
    }
    const room = Math.min(w, h);
    if (rnd() < tarps && room > 11) {
      // the blue ones
      const a = between(0.04, 0.16);
      const b = between(0.76, 0.98);
      const loose = Math.min(4.5, room * 0.13);
      const corner = (u, v) => [x + w * u + between(-loose, loose), y + h * v + between(-loose, loose)];
      const points = [corner(a, a * 0.6), corner(b, a), corner(b * 0.99, b), corner(a, b)];
      c.fillStyle = "rgba(12,26,40,.42)";
      c.beginPath();
      points.forEach(([px, py], i) => (i ? c.lineTo(px + 1.4, py + 1.8) : c.moveTo(px + 1.4, py + 1.8)));
      c.fill();
      c.fillStyle = pick(["#1761d4", "#1f6fe0", "#0f58c4", "#2b7ce6"]);
      c.beginPath();
      points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.closePath();
      c.fill();
      // one lit fold and one in shade, never a tidy grid
      const [p0, p1, p2, p3] = points;
      const f = between(0.3, 0.7);
      const top = [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f];
      const low = [p3[0] + (p2[0] - p3[0]) * (f + between(-0.12, 0.12)), p3[1] + (p2[1] - p3[1]) * f];
      c.fillStyle = "rgba(6,34,96,.3)";
      c.beginPath();
      c.moveTo(...top);
      c.lineTo(...p1);
      c.lineTo(...p2);
      c.lineTo(...low);
      c.fill();
      c.strokeStyle = "rgba(210,230,255,.5)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(...top);
      c.lineTo(...low);
      if (rnd() < 0.5) {
        c.moveTo(p0[0] * 0.5 + p3[0] * 0.5, p0[1] * 0.5 + p3[1] * 0.5);
        c.lineTo(p1[0] * 0.55 + p2[0] * 0.45, p1[1] * 0.55 + p2[1] * 0.45);
      }
      c.stroke();
      return;
    }
    if (tin || room < 13) return;
    if (rnd() < 0.55) {
      const bw = between(5, 9);
      const bh = between(4, 7);
      const bx = x + between(2, Math.max(2.1, w - bw - 2));
      const by = y + between(2, Math.max(2.1, h - bh - 3));
      c.fillStyle = "rgba(20,30,34,.4)";
      c.fillRect(bx + 1.4, by + 1.6, bw + 1, bh + 1);
      c.fillStyle = "#d3d1c8";
      c.fillRect(bx, by, bw, bh);
    }
    for (let i = 0; i < 2; i += 1) {
      if (rnd() > 0.46) continue;
      const r = between(1.8, 2.9);
      const tx = x + between(4, Math.max(4.1, w - 4));
      const ty = y + between(4, Math.max(4.1, h - 4));
      c.fillStyle = "rgba(20,30,34,.45)";
      c.beginPath();
      c.arc(tx + 1.3, ty + 1.5, r, 0, 7);
      c.fill();
      c.fillStyle = rnd() < 0.78 ? "#23292b" : "#e8ebea";
      c.beginPath();
      c.arc(tx, ty, r, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.4)";
      c.beginPath();
      c.arc(tx - r * 0.3, ty - r * 0.35, r * 0.34, 0, 7);
      c.fill();
    }
    if (rnd() < 0.13 && w > 18) {
      const ly = y + h * between(0.3, 0.7);
      for (let i = 0; i < 5; i += 1) {
        c.fillStyle = pick(cloths);
        c.fillRect(x + 3.5 + i * ((w - 8) / 5), ly, 2.4, between(2.4, 4));
      }
    } else if (rnd() < 0.05 && w > 16 && h > 14) {
      c.fillStyle = "#24406b";
      c.fillRect(x + w * 0.2, y + h * 0.25, w * 0.5, h * 0.42);
      c.strokeStyle = "rgba(200,220,245,.5)";
      c.lineWidth = 0.5;
      c.strokeRect(x + w * 0.2, y + h * 0.25, w * 0.25, h * 0.21);
      c.strokeRect(x + w * 0.45, y + h * 0.46, w * 0.25, h * 0.21);
    }
  });

  // flat monsoon light
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#cfdadd";
  c.fillRect(0, 0, width, height);
  c.globalCompositeOperation = "source-over";

  return { roads: roads.filter((road) => road.width > 8) };
}

function cloudSprite(seed) {
  const size = 200;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  if (!c) return null;
  const rnd = mulberry(seed);
  const grid = Array.from({ length: 65 * 65 }, rnd);
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const at = (a, b) => grid[(b & 63) * 65 + (a & 63)];
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
  const image = c.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let value = 0;
      let amp = 0.5;
      let f = 0.024;
      for (let o = 0; o < 5; o += 1) {
        value += amp * noise(x * f + seed, y * f + seed * 2);
        amp *= 0.5;
        f *= 2.05;
      }
      const d = Math.hypot(x - size / 2, (y - size / 2) * 1.2) / (size / 2);
      const body = Math.max(0, 1 - d * d);
      const a = Math.min(1, Math.max(0, (value * 0.95 + body * 0.75 - 0.72) * 2.7)) * Math.min(1, body * 2.4);
      const shade = 176 + 74 * Math.min(1, Math.max(0, (value - 0.34) * 2.4));
      const i = (y * size + x) * 4;
      image.data[i] = shade;
      image.data[i + 1] = shade + 3;
      image.data[i + 2] = shade + 5;
      image.data[i + 3] = a * 255;
    }
  }
  c.putImageData(image, 0, 0);
  const dark = document.createElement("canvas");
  dark.width = size;
  dark.height = size;
  const d = dark.getContext("2d");
  d.drawImage(canvas, 0, 0);
  d.globalCompositeOperation = "source-in";
  d.fillStyle = "#0d1c26";
  d.fillRect(0, 0, size, size);
  return { light: canvas, dark };
}

const vehicles = [
  { l: 4.2, w: 2, body: "#e2603c", rider: true },
  { l: 4.2, w: 2, body: "#e8b23a", rider: true },
  { l: 4.2, w: 2, body: "#3f9d62", rider: true },
  { l: 6.5, w: 4, body: "#e9c42f", roof: "#23292b" },
  { l: 6.5, w: 4, body: "#4d9b51", roof: "#e9c42f" },
  { l: 9, w: 4.4, body: "#eef1f1", roof: "#c9d3d6" },
  { l: 9, w: 4.4, body: "#8c979c", roof: "#aab4b8" },
  { l: 17, w: 5.4, body: "#c93f36", roof: "#e2857e" },
];

/**
 * @param places [{ x, y, wet }] in 0..1; wet 0..1 is how heavy the cloud over it is
 */
export function mountAir(canvas, { width, height, scale = 1, roads = [], places = [], seed = 7, still = false }) {
  const c = canvas.getContext("2d");
  if (!c) return { update() {}, destroy() {} };
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const rnd = mulberry(seed + 99);
  const sprites = [cloudSprite(seed + 1), cloudSprite(seed + 5), cloudSprite(seed + 9)];
  const cos = Math.cos(TILT);
  const sin = Math.sin(TILT);

  const traffic = [];
  const density = Math.min(90, Math.round((width * height) / 11000));
  for (let i = 0; i < density && roads.length; i += 1) {
    const road = roads[(rnd() * roads.length) | 0];
    const kind = vehicles[(rnd() * (road.width > 14 ? vehicles.length : 5)) | 0];
    const way = rnd() < 0.5 ? 1 : -1;
    // keep left
    const lane = road.width * (0.2 + rnd() * 0.1) * way * (road.vertical ? 1 : -1);
    traffic.push({ road, kind, way, lane, at: rnd(), speed: (kind.l > 12 ? 13 : 20) + rnd() * 18 });
  }

  let clouds = [];
  const update = (next) => {
    clouds = next.map((place, i) => {
      const before = clouds[i];
      return { x: before?.x ?? place.x, y: before?.y ?? place.y, wet: before?.wet ?? place.wet, tx: place.x, ty: place.y, twet: place.wet, turn: before?.turn ?? rnd() * 6, sprite: sprites[i % 3] };
    });
    if (still) draw(0);
  };

  let time = 0;
  function draw(dt) {
    time += dt;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, width, height);

    c.save();
    c.translate(width / 2, height / 2);
    c.rotate(TILT);
    traffic.forEach((v) => {
      const length = v.road.to - v.road.from;
      v.at += (v.speed * dt * v.way) / length;
      if (v.at > 1) v.at -= 1;
      if (v.at < 0) v.at += 1;
      const along = v.road.from + v.at * length;
      const x = v.road.vertical ? v.road.at + v.lane : along;
      const y = v.road.vertical ? along : v.road.at + v.lane;
      const sx = x * cos - y * sin;
      const sy = x * sin + y * cos;
      if (Math.abs(sx) > width / 2 + 20 || Math.abs(sy) > height / 2 + 20) return;
      const { l, w, body, roof, rider } = v.kind;
      const bw = v.road.vertical ? w : l;
      const bh = v.road.vertical ? l : w;
      c.fillStyle = "rgba(14,24,28,.5)";
      c.fillRect(x - bw / 2 + 1, y - bh / 2 + 1.2, bw, bh);
      c.fillStyle = body;
      c.fillRect(x - bw / 2, y - bh / 2, bw, bh);
      if (roof) {
        c.fillStyle = roof;
        c.fillRect(x - bw * 0.3, y - bh * 0.3, bw * 0.6, bh * 0.6);
      }
      if (rider) {
        c.fillStyle = "#1b2325";
        c.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
      }
    });
    c.restore();

    const size = Math.max(210, Math.min(width, height * 1.35) * 0.62);
    clouds.forEach((cloud) => {
      const ease = Math.min(1, dt * 2.2);
      cloud.x += (cloud.tx - cloud.x) * ease;
      cloud.y += (cloud.ty - cloud.y) * ease;
      cloud.wet += (cloud.twet - cloud.wet) * ease;
      if (!cloud.sprite || cloud.wet < 0.05) return;
      const drift = Math.sin(time * 0.11 + cloud.turn) * 0.035;
      const x = (cloud.x + drift) * width;
      const y = (cloud.y + Math.cos(time * 0.09 + cloud.turn) * 0.02) * height;
      const s = size * (0.6 + cloud.wet * 0.62);
      c.globalAlpha = 0.2 + 0.4 * cloud.wet;
      c.drawImage(cloud.sprite.dark, x - s * 0.48, y - s * 0.36, s, s * 0.82);
      c.globalAlpha = 1;
      cloud.px = x;
      cloud.py = y;
      cloud.ps = s;
    });

    // rain under the heavy ones, falling away from the eye
    c.lineCap = "round";
    clouds.forEach((cloud, n) => {
      if (cloud.wet < 0.52 || !cloud.ps) return;
      const count = Math.round(150 * cloud.wet);
      c.strokeStyle = "rgba(226,238,244,.72)";
      c.lineWidth = 1.1;
      c.beginPath();
      for (let i = 0; i < count; i += 1) {
        const phase = (time * 1.9 + i * 0.6180339 + n) % 1;
        const a = i * 2.39996 + n;
        const r = Math.sqrt((i + 0.5) / count) * cloud.ps * 0.33;
        const gx = cloud.px + Math.cos(a) * r;
        const gy = cloud.py + Math.sin(a) * r * 0.82 + 10;
        const ox = (gx - width / 2) * 0.09;
        const oy = (gy - height / 2) * 0.09 - 12;
        const k = 1 - phase;
        c.moveTo(gx + ox * k, gy + oy * k);
        c.lineTo(gx + ox * Math.max(0, k - 0.3), gy + oy * Math.max(0, k - 0.3));
      }
      c.stroke();
    });

    clouds.forEach((cloud) => {
      if (!cloud.ps) return;
      const { ps: s } = cloud;
      const lift = 0.13;
      const x = cloud.px + (cloud.px - width / 2) * lift - s * 0.05;
      const y = cloud.py + (cloud.py - height / 2) * lift - s * 0.2;
      c.globalAlpha = Math.min(0.88, 0.1 + cloud.wet * 0.86);
      c.drawImage(cloud.sprite.light, x - s * 0.4, y - s * 0.34, s * 0.8, s * 0.66);
      if (cloud.wet > 0.5) {
        c.globalAlpha = (cloud.wet - 0.5) * 0.7;
        c.drawImage(cloud.sprite.dark, x - s * 0.36, y - s * 0.22, s * 0.74, s * 0.58);
      }
      c.globalAlpha = 1;
    });
  }

  update(places);
  let frame = 0;
  let last = 0;
  let onScreen = true;
  const loop = (now) => {
    frame = window.requestAnimationFrame(loop);
    if (now - last < 30) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    draw(dt);
  };
  const start = () => {
    if (!frame && onScreen && !still) {
      last = performance.now();
      frame = window.requestAnimationFrame(loop);
    }
  };
  const stop = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  };
  const watch =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen) start();
          else stop();
        });
  watch?.observe(canvas);
  draw(0.016);
  start();

  return {
    update,
    destroy() {
      stop();
      watch?.disconnect();
    },
  };
}
