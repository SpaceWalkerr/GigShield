import { describe, expect, it } from "vitest";
import { hindiToHinglish, languageModes, selectLabel } from "./i18n";

describe("hindiToHinglish", () => {
  it("uses the spelling people type", () => {
    expect(hindiToHinglish("आपकी कमाई")).toBe("Aapki kamai");
    expect(hindiToHinglish("बारिश में पैसा")).toBe("Baarish mein paisa");
    expect(hindiToHinglish("प्लान बदलना")).toBe("Plan badalna");
    expect(hindiToHinglish("यह नहीं है।")).toBe("Yeh nahin hai.");
  });

  it("leaves Latin text and numbers alone", () => {
    expect(hindiToHinglish("GigShield ₹129")).toBe("GigShield ₹129");
    expect(hindiToHinglish("२४ घंटे")).toBe("24 ghante");
  });
});

describe("selectLabel", () => {
  it("picks the right language and falls back sensibly", () => {
    expect(selectLabel(languageModes.ENGLISH, "Plan", "प्लान")).toBe("Plan");
    expect(selectLabel(languageModes.HINDI, "Plan", "प्लान")).toBe("प्लान");
    expect(selectLabel(languageModes.HINGLISH, "Plan", "प्लान", "Apna plan")).toBe("Apna plan");
    expect(selectLabel(languageModes.HINGLISH, "Plan", "प्लान")).toBe("Plan");
    expect(selectLabel(languageModes.HINGLISH, "Plan")).toBe("Plan");
    expect(selectLabel(languageModes.HINDI, "Plan")).toBe("Plan");
  });
});
