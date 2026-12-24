/** "07:00 - 22:00" to [7, 22]; "24 x 7" to [0, 24]. */
export function coverHours(text) {
  const match = String(text).match(/(\d{1,2}):\d{2}\s*-\s*(\d{1,2}):\d{2}/);
  return match ? [Number(match[1]), Number(match[2])] : [0, 24];
}

/** 18.5 to "6:30 pm", joined so it never splits over two lines. */
export function clock(hour) {
  const whole = Math.floor(hour) % 24;
  const minutes = Math.round((hour % 1) * 60);
  return `${whole % 12 || 12}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}\u00a0${whole < 12 ? "am" : "pm"}`;
}

/** How many hours of a shift a plan covers. Shifts may run past midnight. */
export function shiftCover(planHours, start, end) {
  const [from, to] = coverHours(planHours);
  const length = (end - start + 24) % 24 || 24;
  let covered = 0;
  for (let i = 0; i < length * 2; i += 1) {
    const at = (start + i / 2) % 24;
    if (at >= from && at < to) covered += 0.5;
  }
  return { length, covered };
}
