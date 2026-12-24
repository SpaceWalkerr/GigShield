import { describe, expect, it } from "vitest";
import { clock, coverHours, shiftCover } from "./dayHours";

describe("day hours", () => {
  it("reads a plan's hours", () => {
    expect(coverHours("07:00 - 22:00")).toEqual([7, 22]);
    expect(coverHours("24 x 7")).toEqual([0, 24]);
  });

  it("writes the time the way people say it", () => {
    expect(clock(0)).toBe("12\u00a0am");
    expect(clock(12)).toBe("12\u00a0pm");
    expect(clock(18.5)).toBe("6:30\u00a0pm");
    expect(clock(24)).toBe("12\u00a0am");
  });

  it("counts covered hours, including shifts past midnight", () => {
    expect(shiftCover("07:00 - 22:00", 11, 23)).toEqual({ length: 12, covered: 11 });
    expect(shiftCover("06:00 - 23:00", 18, 1)).toEqual({ length: 7, covered: 5 });
    expect(shiftCover("24 x 7", 18, 1)).toEqual({ length: 7, covered: 7 });
  });
});
