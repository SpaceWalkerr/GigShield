const LATE = 0.024; // seconds between two frames: slower than about 42 a second
const HEAVY = 14; // milliseconds of work that can't fit in a 60-a-second frame
const LOOK = 30; // frames to watch before judging
const SAMPLES = 9; // frames to time once they come late
const REST = 600; // frames to leave it alone when the picture isn't the problem

/**
 * Lets a moving picture give up sharpness, not smoothness, when a phone can't
 * keep up with it.
 *
 * Late frames alone don't prove that: battery savers hold the whole browser to
 * 30 frames a second, and a blurry picture wouldn't bring one of them back. So
 * when frames come late, time the work itself, and only then decide.
 *
 * quality  pixels per screen pixel to start with
 * least    never go below this
 * by       at most this much is left after each step down
 * finish   returns once the picture is really drawn
 * change   called with the new quality
 *
 * Returns a function to call at the end of every frame with the seconds since
 * the last frame and the time this frame's work began.
 */
export function watchSharpness({ quality, least, by, finish, change }) {
  let counted = 0;
  let late = 0;
  let work = null;

  return (elapsed, began) => {
    if (quality <= least) return;

    if (work) {
      finish();
      work.push(performance.now() - began);
      if (work.length < SAMPLES) return;
      const typical = work.sort((a, b) => a - b)[SAMPLES >> 1];
      work = null;
      if (typical > HEAVY) {
        // drawing time follows the number of pixels, so go straight to a size that fits
        quality = Math.max(least, quality * Math.min(by, Math.sqrt(HEAVY / typical)));
        change(quality);
      } else {
        counted = -REST;
      }
      return;
    }

    counted += 1;
    if (counted <= 0) return;
    if (elapsed > LATE) late += 1;
    if (counted === LOOK) {
      if (late > LOOK / 2) work = [];
      counted = 0;
      late = 0;
    }
  };
}
