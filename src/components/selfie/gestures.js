/**
 * The hand signs a rider can be asked for, and how to recognise them.
 * Only signs the detector can really confirm are listed. `fingers` drives the
 * drawing: thumb, index, middle, ring, little.
 */
export const gestures = [
  { key: "open_palm", fingers: [1, 1, 1, 1, 1], name: ["an open palm", "खुली हथेली", "khuli hatheli"] },
  { key: "fist", fingers: [0, 0, 0, 0, 0], name: ["a closed fist", "बंद मुट्ठी", "band mutthi"] },
  { key: "thumbs_up", side: true, name: ["a thumbs up", "अंगूठा ऊपर", "thumbs up"] },
  { key: "peace", fingers: [0, 1, 1, 0, 0], name: ["a peace sign", "दो उंगलियां (V)", "peace sign (V)"] },
  { key: "point_up", fingers: [0, 1, 0, 0, 0], name: ["one finger up", "एक उंगली ऊपर", "ek ungli upar"] },
  { key: "ok", ring: true, name: ["an OK sign", "OK का इशारा", "OK sign"] },
  { key: "three", fingers: [0, 1, 1, 1, 0], name: ["three fingers", "तीन उंगलियां", "teen ungliyan"] },
  { key: "four", fingers: [0, 1, 1, 1, 1], name: ["four fingers", "चार उंगलियां", "chaar ungliyan"] },
];

export const gestureByKey = Object.fromEntries(gestures.map((gesture) => [gesture.key, gesture]));

export const holdMs = 3000;

export function pickGesture(previousKey) {
  const others = gestures.filter((gesture) => gesture.key !== previousKey);
  return others[Math.floor(Math.random() * others.length)];
}

// Measured against the size of the hand, so a hand held far away counts the same
// as one close to the camera.
const fingerRise = 0.08;
const thumbRise = 0.2;

function isUp(landmarks, tipIndex, jointIndex, size) {
  const tip = landmarks[tipIndex];
  const joint = landmarks[jointIndex];
  return Boolean(tip && joint) && tip.y < joint.y - fingerRise * size;
}

function distance(a, b) {
  if (!a || !b) return 0;
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
}

/** The 21 hand points from MediaPipe in, the best matching sign out. */
export function classifyHand(landmarks) {
  const [wrist, , thumbBase, , thumbTip] = landmarks;
  const size = Math.max(0.0001, distance(wrist, landmarks[9]));
  const index = isUp(landmarks, 8, 6, size);
  const middle = isUp(landmarks, 12, 10, size);
  const ring = isUp(landmarks, 16, 14, size);
  const little = isUp(landmarks, 20, 18, size);
  const thumbOut = distance(thumbTip, wrist) > distance(thumbBase, wrist) + 0.12 * size;
  const thumbUp = thumbTip?.y < thumbBase?.y - thumbRise * size;
  const pinch = distance(thumbTip, landmarks[8]);
  const pinched = pinch > 0 && pinch < 0.22 * size;

  const scores = {
    ok: pinched && middle && ring && little ? 1 : pinched ? 0.8 : 0,
    thumbs_up: thumbOut && thumbUp && !index && !middle && !ring && !little ? 1 : 0,
    open_palm: index && middle && ring && little ? (thumbOut ? 1 : 0.85) : 0,
    four: index && middle && ring && little && !thumbOut ? 0.9 : 0,
    three: index && middle && ring && !little ? 0.9 : 0,
    peace: index && middle && !ring && !little ? 1 : 0,
    point_up: index && !middle && !ring && !little ? 1 : 0,
    fist: !index && !middle && !ring && !little ? (thumbOut && thumbUp ? 0.5 : 1) : 0,
  };

  return Object.entries(scores).reduce((best, [key, score]) => (score > best.score ? { key, score } : best), { key: "", score: 0 });
}
