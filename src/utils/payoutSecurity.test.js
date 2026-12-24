import { beforeEach, describe, expect, it } from "vitest";
import { runPayoutSecurityChecks } from "./payoutSecurity";

describe("payout security", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("passes fast path checks for low risk mode", () => {
    const result = runPayoutSecurityChecks({
      evidence: null,
      workerCity: "Bengaluru",
      strictVerification: false,
    });

    expect(result.ok).toBe(true);
    expect(result.fingerprint).toBeTruthy();
  });

  it("fails strict checks without claim location evidence", () => {
    const result = runPayoutSecurityChecks({
      evidence: {},
      workerCity: "Bengaluru",
      strictVerification: true,
    });

    expect(result.ok).toBe(false);
    expect(result.reasonCode).toBe("GEO_MISMATCH");
  });

  it("accepts a New Delhi rider who is in New Delhi", () => {
    const result = runPayoutSecurityChecks({
      evidence: { location: { lat: 28.62, lon: 77.21 } },
      workerCity: "New Delhi",
      strictVerification: true,
    });

    expect(result.ok).toBe(true);
  });

  it("still stops a rider who is in another city", () => {
    const result = runPayoutSecurityChecks({
      evidence: { location: { lat: 19.076, lon: 72.8777 } },
      workerCity: "New Delhi",
      strictVerification: true,
    });

    expect(result.reasonCode).toBe("GEO_MISMATCH");
  });
});
