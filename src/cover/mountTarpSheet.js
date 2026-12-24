import { createTarpScene } from "./tarpScene";
import { watchSharpness } from "./watchSharpness";

const STEP = 1 / 60;

/** Stencil one line of text across the sheet, stretched to read from the front. */
function stencil(scene, text) {
  const art = document.createElement("canvas");
  art.width = 1024;
  art.height = Math.round((1024 * scene.settings.depth) / scene.settings.width);
  const pen = art.getContext("2d");
  if (pen && text) {
    pen.fillStyle = "#fff";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = '200px "Bakbak One", "Arial Black", sans-serif';
    const wide = pen.measureText(text).width;
    const fit = Math.min(1.5, 830 / wide);
    pen.translate(512, art.height * 0.52);
    pen.scale(fit, Math.min(2.1, fit * 1.55));
    pen.fillText(text, 0, 0);
  }
  scene.setPrint(art);
}

/**
 * A sheet on four ropes inside `box`. The corners are 0 back left, 1 back
 * right, 2 front left, 3 front right. Each frame writes where they are on
 * screen to --x0/--y0 … --x3/--y3 so labels can hold on to them.
 */
export function mountTarpSheet({ canvas, box, still, ties = [true, true, true, true], print = "", zoom = 1, ...options }) {
  const scene = createTarpScene(canvas, { preset: "sheet", ...options });
  if (!scene) {
    box.dataset.still = "";
    return null;
  }

  const base = scene.settings.cameraStart;
  let quality = Math.min(window.devicePixelRatio || 1, 2);
  let frame = 0;
  let last = 0;
  let owed = 0;
  let onScreen = false;
  let dead = false;

  const settle = (steps) => {
    for (let i = 0; i < steps; i += 1) scene.step(STEP);
  };
  const paint = () => {
    scene.draw();
    scene.corners().forEach(([x, y], i) => {
      box.style.setProperty(`--x${i}`, `${(x * 100).toFixed(2)}%`);
      box.style.setProperty(`--y${i}`, `${(y * 100).toFixed(2)}%`);
    });
  };
  const layout = () => {
    const { offsetWidth: width, offsetHeight: height } = box;
    if (!width || !height) return;
    const aspect = width / height;
    const half = Math.tan((base.fov * Math.PI) / 360) * Math.max(1 / zoom, 1.42 / aspect);
    scene.setCamera({ ...base, fov: (Math.atan(half) * 360) / Math.PI });
    scene.resize(Math.round(width * quality), Math.round(height * quality));
    paint();
  };

  const keepUp = watchSharpness({
    quality,
    least: 0.8,
    by: 0.7,
    finish: scene.finish,
    change: (next) => {
      quality = next;
      layout();
    },
  });

  const loop = (now) => {
    frame = window.requestAnimationFrame(loop);
    const began = performance.now();
    const elapsed = Math.min(0.1, (now - last) / 1000 || STEP);
    last = now;
    owed += elapsed;
    let steps = 0;
    while (owed >= STEP && steps < 3) {
      scene.step(STEP);
      owed -= STEP;
      steps += 1;
    }
    if (steps === 3) owed = 0;
    paint();
    keepUp(elapsed, began);
  };
  const start = () => {
    if (frame || still || dead || !onScreen) return;
    last = performance.now();
    frame = window.requestAnimationFrame(loop);
  };
  const stop = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  };

  const onDown = (event) => {
    if (event.target.closest("a, button, input")) return;
    const area = canvas.getBoundingClientRect();
    scene.poke((event.clientX - area.left) / area.width, (event.clientY - area.top) / area.height, 0.12);
  };

  const setTies = (next) => {
    let changed = false;
    next.forEach((held, i) => {
      if (scene.pins[i].held === Boolean(held)) return;
      changed = true;
      if (held) scene.tie(i, still);
      else scene.untie(i);
    });
    if (changed && still) {
      settle(260);
      paint();
    }
  };

  ties.forEach((held, i) => !held && scene.untie(i));
  if (scene.settings.ground !== undefined && !ties.some(Boolean)) scene.heap();
  settle(200);
  stencil(scene, print);
  layout();

  const resizeWatch = new ResizeObserver(layout);
  resizeWatch.observe(box);
  const screenWatch = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) start();
    else stop();
  });
  screenWatch.observe(box);
  box.addEventListener("pointerdown", onDown);

  let printed = print;
  document.fonts?.load?.('64px "Bakbak One"').then(() => {
    if (dead) return;
    stencil(scene, printed);
    if (still) paint();
  });

  return {
    setTies,
    setPrint(text) {
      printed = text;
      stencil(scene, text);
      if (still) paint();
    },
    setRain(amount) {
      scene.setRain(amount);
      if (still) paint();
    },
    setLight(amount) {
      scene.setLight(amount);
      if (still) paint();
    },
    destroy() {
      dead = true;
      stop();
      resizeWatch.disconnect();
      screenWatch.disconnect();
      box.removeEventListener("pointerdown", onDown);
    },
  };
}
