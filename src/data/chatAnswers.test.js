import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatCurrency } from "../utils/format";
import { getDailyPayoutCap } from "../utils/payout";
import { chatPlan, quickTopics, topicFor, topics } from "./chatAnswers";
import planDetails from "./planDetails.json";
import triggerEvents from "./triggerEvents.json";

const languages = [(en) => en, (_en, hi) => hi, (_en, _hi, hin) => hin];
const standard = planDetails.find((plan) => plan.id === "standard");

describe("CookieByte's own answers", () => {
  it("recognises each button question when it is typed, in all three languages", () => {
    quickTopics.forEach((topic) => topic.ask.forEach((question) => expect(topicFor(question)?.id, question).toBe(topic.id)));
  });

  it("sends everyday questions to the right topic", () => {
    const asked = {
      "Is rain covered?": "causes",
      "zomato band ho gaya to?": "causes",
      "क्या बारिश में पैसा मिलता है": "causes",
      "I had an accident on my bike": "not-covered",
      "why was my payout not paid": "stopped",
      "paisa nahi mila": "stopped",
      "do you keep my photo?": "selfie",
      "raat ko cover milega?": "plans",
      "how much is Pro": "plans",
      "can I add friends": "team",
      "how do I sign up": "start",
      "kab milega paisa": "time",
      "is this real money": "demo",
      namaste: "hello",
    };
    Object.entries(asked).forEach(([question, id]) => expect(topicFor(question)?.id, question).toBe(id));
    expect(topicFor("tell me a joke")).toBeNull();
  });

  it("quotes the plan the rider is on", () => {
    const causes = topics.find((topic) => topic.id === "causes");
    const rain = triggerEvents.find((event) => event.id === "heavy-rain").payoutByPlan;
    languages.forEach((t) => {
      expect(causes.answer(t, chatPlan({ selectedPlanId: "pro" }))).toContain(formatCurrency(rain.pro));
      expect(causes.answer(t, chatPlan(null))).toContain(formatCurrency(rain.standard));
    });
    expect(chatPlan(null)).toBe(standard);
  });
});

describe("plan numbers", () => {
  const chatServer = readFileSync("server.js", "utf8");
  const readme = readFileSync("README.md", "utf8");
  const plansAnswer = topics.find((topic) => topic.id === "plans").answer(languages[0], standard);

  it.each(planDetails.map((plan) => [plan.name, plan]))("%s costs and pays the same everywhere", (name, plan) => {
    const price = `₹${plan.weeklyPremium}`;
    const cap = formatCurrency(getDailyPayoutCap(plan.id));
    expect(chatServer).toContain(`${name}: ${price} a week`);
    expect(chatServer).toContain(`pays up to ${cap} a day`);
    expect(chatServer).toContain(`${name} (${price})`);
    expect(readme).toContain(`| **${name}** | ${price} | ${cap}/day |`);
    expect(plansAnswer).toContain(price);
    expect(plansAnswer).toContain(cap);
  });

  it("gives the chat server the same fixed payouts", () => {
    triggerEvents.forEach(({ payoutByPlan }) => {
      expect(chatServer).toContain(["basic", "standard", "pro"].map((id) => formatCurrency(payoutByPlan[id])).join("/"));
    });
  });
});
