import { createTarpScene } from "./tarpScene";

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const STEP = 1 / 60;
const OPENING_SECONDS = 1.5;

/** Stencil the name along the front flap. */
function printFlap(scene) {
  const { width, valance } = scene.settings;
  const art = document.createElement("canvas");
  art.width = 2048;
  art.height = Math.max(32, Math.round((2048 * valance) / width));
  const pen = art.getContext("2d");
  if (!pen) return;
  const size = art.height * 0.6;
  pen.fillStyle = "#fff";
  pen.font = `${size}px "Bakbak One", "Arial Black", sans-serif`;
  pen.textBaseline = "middle";
  pen.textAlign = "center";
  // an odd number of names keeps one whole in the middle of the page
  let count = Math.max(1, Math.round(width / 1.7));
  if (count % 2 === 0) count -= 1;
  const gap = Math.min(2048 / count, (1.75 / width) * 2048);
  for (let i = -count; i <= count; i += 1) pen.fillText("GIGSHIELD", 1024 + i * gap, art.height * 0.6);
  scene.setPrint(art);
}

/**
 * Runs the hero tarp.
 *
 * stage   the sticky screen-high box the canvas fills
 * slot    an empty element in the headline; the tarp hangs exactly there
 * track   the tall wrapper; scrolling through it walks the camera under the tarp
 */
export function mountTarpHero({ canvas, stage, slot, track, still }) {
  const small = stage.clientWidth < 720;
  const scene = createTarpScene(canvas, {
    preset: "canopy",
    drops: small ? 900 : 2400,
    depth: small ? 2.2 : 2.5,
    nz: small ? 16 : 20,
    nv: small ? 5 : 6,
    raise: still ? 1 : 0,
    ...(small ? { cameraEnd: { fov: 58, eye: [0, -1.2, 1.7], at: [0, 0.3, -0.8] } } : null),
  });
  if (!scene) {
    stage.dataset.still = "";
    return () => {};
  }

  const S = scene.settings;
  let quality = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
  let opening = still ? 1 : 0;
  let view = 0;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let slow = 0;
  let counted = 0;
  let onScreen = true;
  let gone = false;

  const settle = (steps) => {
    for (let i = 0; i < steps; i += 1) scene.step(STEP);
  };

  const paint = () => {
    const height = track.offsetHeight - stage.offsetHeight;
    const target = still || height <= 0 ? 0 : clamp01(-track.getBoundingClientRect().top / height);
    view += (target - view) * 0.35;
    if (Math.abs(target - view) < 0.001) view = target;
    scene.setView(view);
    scene.setLight(1 - 0.34 * clamp01(view * 1.4 - 0.3));
    const marks = scene.marks();
    stage.style.setProperty("--view", view.toFixed(4));
    stage.style.setProperty("--rope-y", `${(marks.rope * 100).toFixed(2)}%`);
    stage.style.setProperty("--hem-y", `${(marks.hem * 100).toFixed(2)}%`);
    stage.style.setProperty("--low-y", `${(marks.low * 100).toFixed(2)}%`);
    if (opening < 1) stage.style.setProperty("--lead", `${(marks.lead * 100).toFixed(2)}%`);
    else stage.style.removeProperty("--lead");
    scene.draw();
  };

  const layout = () => {
    const box = stage.getBoundingClientRect();
    const hole = slot.getBoundingClientRect();
    if (!box.width || !box.height) return;
    scene.resize(Math.round(box.width * quality), Math.round(box.height * quality));
    const offset = hole.top - box.top;
    scene.setFrame((offset + 20) / box.height, (offset + hole.height - (small ? 22 : 40)) / box.height);
    const wanted = scene.visibleWidth(box.width / box.height) * 1.06;
    if (Math.abs(wanted - S.width) / wanted > 0.03) {
      S.width = wanted;
      S.eyelets = Math.max(3, Math.min(10, Math.round(wanted / 0.87) + 1));
      S.nx = Math.max(24, Math.min(66, Math.round(wanted * 12)));
      scene.build();
      printFlap(scene);
      settle(opening < 1 ? 20 : 150);
    }
    // resizing a canvas clears it, so always redraw in the same frame
    paint();
  };

  const loop = (now) => {
    frame = window.requestAnimationFrame(loop);
    const elapsed = Math.min(0.1, (now - last) / 1000 || STEP);
    last = now;
    owed += elapsed;
    let steps = 0;
    while (owed >= STEP && steps < 3) {
      if (opening < 1) {
        opening = Math.min(1, opening + STEP / OPENING_SECONDS);
        scene.setRaise(opening);
      }
      scene.step(STEP);
      owed -= STEP;
      steps += 1;
    }
    if (steps === 3) owed = 0;
    paint();

    // drop resolution, not frames, when a phone struggles
    if (opening === 1 && quality > 0.75) {
      counted += 1;
      if (elapsed > 0.024) slow += 1;
      if (counted === 50) {
        if (slow > 25) {
          quality = Math.max(0.75, quality * 0.75);
          layout();
        }
        counted = 0;
        slow = 0;
      }
    }
  };

  const start = () => {
    if (frame || still || gone || !onScreen) return;
    last = performance.now();
    frame = window.requestAnimationFrame(loop);
  };
  const stop = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  };

  const resizeWatch = new ResizeObserver(layout);
  const screenWatch = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) start();
    else stop();
  });

  // hands and wind
  let pointer = null;
  const spot = (event) => {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
  };
  const onMove = (event) => {
    const [u] = spot(event);
    if (pointer !== null) scene.gust(u, (u - pointer) * 22);
    pointer = u;
  };
  const onDown = (event) => {
    if (event.target.closest("a, button")) return;
    if (scene.poke(...spot(event))) {
      stage.dataset.poked = "";
      if (still) {
        settle(90);
        paint();
      }
    }
  };
  const onLost = (event) => {
    event.preventDefault();
    stop();
    gone = true;
    stage.dataset.still = "";
  };

  const fontReady = document.fonts?.load
    ? Promise.race([document.fonts.load('64px "Bakbak One"', "GIGSHIELD"), new Promise((done) => window.setTimeout(done, 1200))])
    : Promise.resolve();

  let cancelled = false;
  fontReady.catch(() => {}).then(() => {
    if (cancelled) return;
    layout();
    if (still) {
      settle(260);
      paint();
    }
    stage.dataset.ready = "";
    resizeWatch.observe(stage);
    resizeWatch.observe(slot);
    screenWatch.observe(stage);
    canvas.addEventListener("webglcontextlost", onLost);
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerdown", onDown);
    start();
  });

  return () => {
    cancelled = true;
    gone = true;
    stop();
    resizeWatch.disconnect();
    screenWatch.disconnect();
    canvas.removeEventListener("webglcontextlost", onLost);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerdown", onDown);
    delete stage.dataset.ready;
  };
}
