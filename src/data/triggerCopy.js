/**
 * Plain words for the seven triggers, in three languages.
 * `when` says exactly what the app checks, so it must match utils/riskEngine.js.
 */
export const triggerCopy = {
  "heavy-rain": {
    name: ["Heavy rain", "तेज़ बारिश", "Tez baarish"],
    when: ["Rain or a thunderstorm in your area", "आपके इलाके में बारिश या आंधी", "Aapke ilaake mein baarish ya aandhi"],
  },
  heatwave: {
    name: ["Heatwave", "लू", "Loo"],
    when: ["Above 40°C, or feels like more than 42°C", "40°C से ऊपर, या 42°C से ज़्यादा जैसा लगे", "40°C se upar, ya 42°C se zyada jaisa lage"],
  },
  "aqi-spike": {
    name: ["Bad air", "खराब हवा", "Kharab hawa"],
    when: ["Air quality at level 4 or 5 out of 5", "हवा की गुणवत्ता 5 में से 4 या 5 पर", "Air quality 5 mein se 4 ya 5 par"],
  },
  "platform-outage": {
    name: ["App outage", "ऐप बंद", "App band"],
    when: ["Your delivery app stops sending orders", "आपका डिलीवरी ऐप ऑर्डर भेजना बंद कर दे", "Aapka delivery app orders bhejna band kar de"],
  },
  "curfew-lockdown": {
    name: ["Sudden curfew", "अचानक कर्फ्यू", "Achanak curfew"],
    when: ["Movement is restricted without notice", "बिना सूचना आने-जाने पर रोक", "Bina notice aane-jaane par rok"],
  },
  "local-strike": {
    name: ["Local strike", "स्थानीय हड़ताल", "Local hadtaal"],
    when: ["A strike blocks pickups or roads", "हड़ताल से पिकअप या रास्ते बंद", "Hadtaal se pickup ya raaste band"],
  },
  "zone-closure": {
    name: ["Zone closed", "ज़ोन बंद", "Zone band"],
    when: ["Your work zone is shut for the day", "आपका काम का ज़ोन दिन भर बंद", "Aapka kaam ka zone din bhar band"],
  },
};
