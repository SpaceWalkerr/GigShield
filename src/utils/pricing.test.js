import { describe, expect, it } from "vitest";
import { calculateWeeklyPremium, higherRisk } from "./pricing";

describe("weekly price", () => {
  it("adds extra apps first, then the risk level", () => {
    expect(calculateWeeklyPremium({ basePremium: 129, platformCount: 1, riskLevel: "Medium" }).adjustedPremium).toBe(142);
    expect(calculateWeeklyPremium({ basePremium: 129, platformCount: 2, riskLevel: "Low" }).adjustedPremium).toBe(141);
  });

  it("keeps the risk agreed at sign-up unless the checks see a higher one", () => {
    expect(higherRisk("Medium", "Low")).toBe("Medium");
    expect(higherRisk("Medium", "High")).toBe("High");
    expect(higherRisk(undefined, "Low")).toBe("Low");
  });
});
