import { describe, expect, it } from "vitest";
import { getPersonaRiskProfile } from "./onboardingProfile";

describe("getPersonaRiskProfile", () => {
  const base = { workPattern: "peak_hours", weeklyEarningsBand: "6000_10000", platform: "zomato", coverageTriggers: ["heavy_rain"] };

  it("treats New Delhi and Delhi as the same city", () => {
    expect(getPersonaRiskProfile({ ...base, city: "New Delhi" })).toEqual(getPersonaRiskProfile({ ...base, city: "Delhi" }));
  });

  it("suggests more cover as risk goes up", () => {
    expect(getPersonaRiskProfile({ ...base, city: "Pune" }).riskLevel).toBe("Medium");
    expect(getPersonaRiskProfile({ ...base, city: "Pune" }).recommendedPlanId).toBe("standard");
    const heavy = { ...base, city: "Delhi", platform: "both", workPattern: "full_time", coverageTriggers: ["heavy_rain", "heatwave", "aqi_spike"] };
    expect(getPersonaRiskProfile(heavy).riskLevel).toBe("High");
    expect(getPersonaRiskProfile(heavy).recommendedPlanId).toBe("pro");
  });
});
