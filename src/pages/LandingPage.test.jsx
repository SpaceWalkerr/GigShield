import React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LandingPage from "./LandingPage";

vi.mock("../utils/siteLanguageContext", () => ({
  useSiteLanguage: () => ({ languageMode: "english", setLanguageMode: vi.fn() }),
}));

vi.mock("../utils/i18n", () => ({
  selectLabel: (_language, english) => english,
}));

describe("LandingPage", () => {
  beforeEach(() => {
    // jsdom has no canvas; the page must still work without it
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("leads with the promise", () => {
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/When it rains,\s*you still get paid\./);
  });

  it("says what GigShield is and what it never covers", () => {
    expect(screen.getByText(/Weekly income cover for delivery riders\./)).toBeDefined();
    expect(screen.getByText(/GigShield covers lost income and nothing else\./)).toBeDefined();
    ["Health", "Life", "Accidents", "Bike repair"].forEach((item) => expect(screen.getByText(item)).toBeDefined());
  });

  it("shows the real price of every plan", () => {
    ["Basic", "Standard", "Pro"].forEach((name) => {
      expect(screen.getByRole("link", { name: `Choose ${name}` }).getAttribute("href")).toBe(`/get-protected?plan=${name.toLowerCase()}`);
    });
    ["₹79", "₹129", "₹179"].forEach((price) => expect(screen.getAllByText(price).length).toBeGreaterThan(0));
  });

  it("links to sign-up and to how it works", () => {
    expect(screen.getByRole("link", { name: /Get covered from ₹79 a week/ }).getAttribute("href")).toBe("/get-protected");
    expect(screen.getByRole("link", { name: /See a shift, minute by minute/ }).getAttribute("href")).toBe("/product");
  });

  it("pays back lost money as the cover is pulled over the week", () => {
    const handle = screen.getByRole("slider", { name: "Pull the cover" });
    fireEvent.keyDown(handle, { key: "End" });
    expect(handle.getAttribute("aria-valuetext")).toBe("Covered to Sunday");
    // Standard: 430 + 410 + 470
    expect(screen.getByText("₹1,310")).toBeDefined();
    fireEvent.keyDown(handle, { key: "Home" });
    expect(handle.getAttribute("aria-valuetext")).toBe("Nothing covered");
  });
});
