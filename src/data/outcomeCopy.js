import { formatCurrency } from "../utils/format";
import { clock, coverHours } from "../utils/dayHours";

/**
 * What a check or a forecast came back with, in words a rider would use.
 * Keys are the status codes from utils/payout.js and utils/predictiveSafetyNet.js.
 */
export const outcomeCopy = {
  paid: {
    level: "go",
    title: ["Payout approved", "भुगतान मंज़ूर", "Payout approved"],
    text: (o) => [
      `${formatCurrency(o.payoutAmount)} is ready for you.`,
      `${formatCurrency(o.payoutAmount)} आपके लिए तैयार है।`,
      `${formatCurrency(o.payoutAmount)} aapke liye taiyaar hai.`,
    ],
  },
  capped: {
    level: "watch",
    title: ["Part payout approved", "आंशिक भुगतान मंज़ूर", "Part payout approved"],
    text: (o) => [
      `You're close to today's limit, so this one pays the ${formatCurrency(o.payoutAmount)} that's left.`,
      `आप आज की सीमा के पास हैं, इसलिए बचे हुए ${formatCurrency(o.payoutAmount)} मिलेंगे।`,
      `Aap aaj ki limit ke paas ho, isliye bache hue ${formatCurrency(o.payoutAmount)} milenge.`,
    ],
  },
  "blocked-cap": {
    level: "stop",
    title: ["Today's limit is used up", "आज की सीमा पूरी हो गई", "Aaj ki limit poori ho gayi"],
    text: () => ["Your plan can pay again from tomorrow.", "आपका प्लान कल से फिर भुगतान करेगा।", "Aapka plan kal se phir pay karega."],
  },
  "blocked-coverage": {
    level: "warn",
    title: ["Outside your covered hours", "कवर के समय से बाहर", "Cover ke time se bahar"],
    text: (o) => {
      const [from, to] = coverHours(o.coverageHours);
      return [
        `Your plan covers ${clock(from)} to ${clock(to)}. Pro covers day and night.`,
        `आपका प्लान ${clock(from)} से ${clock(to)} तक कवर करता है। Pro दिन-रात कवर करता है।`,
        `Aapka plan ${clock(from)} se ${clock(to)} tak cover karta hai. Pro din-raat cover karta hai.`,
      ];
    },
  },
  "blocked-verification": {
    level: "warn",
    title: ["We need a selfie first", "पहले एक सेल्फी चाहिए", "Pehle ek selfie chahiye"],
    text: () => ["Take the selfie check, then this can be paid.", "सेल्फी जांच करें, फिर भुगतान हो सकेगा।", "Selfie check karo, phir payment ho sakega."],
  },
  "blocked-policy": {
    level: "stop",
    title: ["Not covered", "कवर नहीं है", "Cover nahin hai"],
    text: () => ["GigShield only covers income lost to the seven listed causes.", "GigShield सिर्फ सात तय कारणों से खोई कमाई कवर करता है।", "GigShield sirf saat tay wajahon se khoyi kamai cover karta hai."],
  },
  "blocked-cooldown": {
    level: "watch",
    title: ["Checked a moment ago", "अभी-अभी जांचा गया", "Abhi-abhi check hua"],
    text: (o) => [
      `Wait ${waitText(o.waitSeconds, "en")}, then check again.`,
      `${waitText(o.waitSeconds, "hi")} रुकें, फिर दोबारा जांचें।`,
      `${waitText(o.waitSeconds, "hin")} ruko, phir dobara check karo.`,
    ],
  },
  "blocked-dedup": {
    level: "watch",
    title: ["Already counted", "पहले ही गिना जा चुका है", "Pehle hi count ho chuka"],
    text: (o) => [
      `The same stoppage can't pay twice in a row. Try again in ${waitText(o.waitSeconds, "en")}.`,
      `एक ही रुकावट पर लगातार दो बार भुगतान नहीं होता। ${waitText(o.waitSeconds, "hi")} बाद कोशिश करें।`,
      `Ek hi rukawat par lagataar do baar payment nahin hota. ${waitText(o.waitSeconds, "hin")} baad try karo.`,
    ],
  },
  "invalid-trigger": {
    level: "stop",
    title: ["Not covered by this plan", "इस प्लान में कवर नहीं", "Is plan mein cover nahin"],
    text: () => ["Pick one of the seven things your plan covers.", "अपने प्लान में शामिल सात में से एक चुनें।", "Apne plan ki saat cheezon mein se ek chuno."],
  },
  "predictive-approved": {
    level: "go",
    title: ["Likely enough to pay early", "पहले भुगतान लायक संभावना", "Pehle pay karne layak chance"],
    text: (o) => [
      `${o.probabilityAdjustedPct}% likely, and early money starts at ${o.thresholdPct}%. ${formatCurrency(o.advanceAmount)} could be sent before work stops.`,
      `${o.probabilityAdjustedPct}% संभावना है, और पहले भुगतान ${o.thresholdPct}% से शुरू होता है। काम रुकने से पहले ${formatCurrency(o.advanceAmount)} भेजे जा सकते हैं।`,
      `${o.probabilityAdjustedPct}% chance hai, aur early money ${o.thresholdPct}% se shuru hota hai. Kaam rukne se pehle ${formatCurrency(o.advanceAmount)} bheje ja sakte hain.`,
    ],
  },
  "predictive-pending": {
    level: "watch",
    title: ["Not likely enough yet", "अभी संभावना कम है", "Abhi chance kam hai"],
    text: (o) =>
      o.expectedPayout > 0
        ? [
            `${o.probabilityAdjustedPct}% likely. Early money starts at ${o.thresholdPct}%, so nothing is sent yet.`,
            `${o.probabilityAdjustedPct}% संभावना है। पहले भुगतान ${o.thresholdPct}% से शुरू होता है, इसलिए अभी कुछ नहीं भेजा गया।`,
            `${o.probabilityAdjustedPct}% chance hai. Early money ${o.thresholdPct}% se shuru hota hai, isliye abhi kuch nahin bheja gaya.`,
          ]
        : ["Today's limit is already used, so nothing can be sent early.", "आज की सीमा पूरी हो चुकी है, इसलिए पहले कुछ नहीं भेजा जा सकता।", "Aaj ki limit poori ho chuki hai, isliye pehle kuch nahin bheja ja sakta."],
  },
  "predictive-invalid": {
    level: "stop",
    title: ["No forecast for this one", "इसका पूर्वानुमान नहीं है", "Iska forecast nahin hai"],
    text: () => ["Pick one of the seven things your plan covers.", "अपने प्लान में शामिल सात में से एक चुनें।", "Apne plan ki saat cheezon mein se ek chuno."],
  },
};

function waitText(seconds, language) {
  const minutes = Math.ceil((seconds || 0) / 60);
  if ((seconds || 0) < 90) return { en: `${seconds || 0} seconds`, hi: `${seconds || 0} सेकंड`, hin: `${seconds || 0} second` }[language];
  return { en: `${minutes} minutes`, hi: `${minutes} मिनट`, hin: `${minutes} minute` }[language];
}

export function outcomeFor(status) {
  return outcomeCopy[status] || outcomeCopy["invalid-trigger"];
}
