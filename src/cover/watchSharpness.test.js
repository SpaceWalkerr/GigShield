import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchSharpness } from "./watchSharpness";

let clock;
beforeEach(() => {
  clock = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
});
afterEach(() => vi.restoreAllMocks());

/** Plays frames that arrive every `gap` ms and take `work(quality)` ms each. */
function play({ frames, gap, work, quality = 2 }) {
  const seen = [];
  const finish = vi.fn();
  let now = quality;
  const frame = watchSharpness({ quality, least: 0.75, by: 0.75, finish, change: (next) => { now = next; seen.push(next); } });
  for (let i = 0; i < frames; i += 1) {
    const began = clock;
    clock += work(now);
    frame(gap / 1000, began);
    clock = began + gap;
  }
  return { seen, finish };
}

describe("how sharp the tarp is drawn", () => {
  it("leaves a smooth picture alone, without timing it", () => {
    const { seen, finish } = play({ frames: 2000, gap: 16.7, work: () => 5 });
    expect(seen).toEqual([]);
    expect(finish).not.toHaveBeenCalled();
  });

  it("stays sharp when a battery saver holds the phone to 30 frames a second", () => {
    const { seen, finish } = play({ frames: 2000, gap: 33.4, work: () => 6 });
    expect(seen).toEqual([]);
    // it looks again now and then, but doesn't keep timing
    expect(finish.mock.calls.length).toBeLessThan(40);
  });

  it("steps down when the work itself is too slow, and stops at the least", () => {
    const { seen } = play({ frames: 2000, gap: 40, work: () => 28 });
    expect(seen).toEqual([...seen].sort((a, b) => b - a));
    expect(seen.length).toBeGreaterThan(1);
    expect(seen.at(-1)).toBe(0.75);
  });

  it("gets a very slow phone there in one step", () => {
    const { seen } = play({ frames: 200, gap: 130, work: (quality) => 30 * quality * quality });
    expect(seen).toEqual([0.75]);
  });

  it("stops stepping down once the work fits", () => {
    const { seen } = play({ frames: 2000, gap: 33.4, work: (quality) => 9 * quality });
    expect(seen).toEqual([1.5]);
  });
});
