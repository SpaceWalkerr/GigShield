import { describe, expect, it } from "vitest";
import { classifyHand, gestures, pickGesture } from "./gestures";

/* Real MediaPipe readings of a hand held well away from the camera */
const farAway = {
  point_up: [[0.671, 0.399, -0.0], [0.651, 0.383, -0.007], [0.636, 0.357, -0.01], [0.637, 0.336, -0.015], [0.643, 0.321, -0.019], [0.639, 0.324, -0.007], [0.628, 0.287, -0.019], [0.621, 0.266, -0.028], [0.619, 0.249, -0.033], [0.657, 0.327, -0.01], [0.656, 0.304, -0.027], [0.656, 0.329, -0.032], [0.657, 0.349, -0.032], [0.674, 0.332, -0.013], [0.675, 0.31, -0.028], [0.67, 0.334, -0.024], [0.667, 0.351, -0.018], [0.689, 0.34, -0.017], [0.687, 0.325, -0.028], [0.68, 0.338, -0.026], [0.676, 0.35, -0.021]],
  thumbs_up: [[0.569, 0.627, -0.0], [0.563, 0.593, -0.007], [0.573, 0.564, -0.013], [0.585, 0.54, -0.018], [0.586, 0.52, -0.023], [0.614, 0.562, -0.012], [0.62, 0.574, -0.013], [0.611, 0.583, -0.014], [0.601, 0.587, -0.016], [0.627, 0.578, -0.012], [0.627, 0.59, -0.009], [0.616, 0.597, -0.008], [0.606, 0.6, -0.01], [0.632, 0.597, -0.011], [0.63, 0.604, -0.008], [0.621, 0.61, -0.008], [0.611, 0.613, -0.009], [0.635, 0.616, -0.011], [0.634, 0.62, -0.009], [0.625, 0.624, -0.007], [0.616, 0.626, -0.006]],
};
const toPoints = (rows) => rows.map(([x, y, z]) => ({ x, y, z }));

/** A simple upright hand: fingers are 1 (up) or 0 (folded), thumb "out", "in", "up" or "pinch". */
function hand(fingers, thumb) {
  const points = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.7, z: 0 }));
  points[0] = { x: 0.5, y: 0.9, z: 0 };
  fingers.forEach((up, i) => {
    const x = 0.42 + i * 0.05;
    const base = 5 + i * 4;
    points[base] = { x, y: 0.62, z: 0 };
    points[base + 1] = { x, y: up ? 0.5 : 0.56, z: 0 };
    points[base + 2] = { x, y: up ? 0.42 : 0.6, z: 0 };
    points[base + 3] = { x, y: up ? 0.34 : 0.66, z: 0 };
  });
  points[2] = { x: 0.4, y: 0.76, z: 0 };
  points[4] = { out: { x: 0.24, y: 0.62, z: 0 }, in: { x: 0.47, y: 0.74, z: 0 }, up: { x: 0.36, y: 0.44, z: 0 }, pinch: { ...points[8], x: points[8].x - 0.02 } }[thumb];
  return points;
}

describe("hand signs", () => {
  it.each([
    ["open_palm", hand([1, 1, 1, 1], "out")],
    ["four", hand([1, 1, 1, 1], "in")],
    ["three", hand([1, 1, 1, 0], "in")],
    ["peace", hand([1, 1, 0, 0], "in")],
    ["point_up", hand([1, 0, 0, 0], "in")],
    ["fist", hand([0, 0, 0, 0], "in")],
    ["thumbs_up", hand([0, 0, 0, 0], "up")],
    ["ok", hand([1, 1, 1, 1], "pinch")],
  ])("recognises %s", (key, points) => {
    const result = classifyHand(points);
    expect(result.key).toBe(key);
    expect(result.score).toBeGreaterThanOrEqual(0.8);
  });

  it.each(["point_up", "thumbs_up"])("recognises %s from far away", (key) => {
    expect(classifyHand(toPoints(farAway[key])).key).toBe(key);
  });

  it("only asks for signs it can recognise, and never the same one twice", () => {
    expect(gestures).toHaveLength(8);
    for (let i = 0; i < 40; i += 1) expect(pickGesture("fist").key).not.toBe("fist");
  });
});
