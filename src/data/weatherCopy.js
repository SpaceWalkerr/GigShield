/**
 * What the outside check found, in plain words. Keys are the triggerType values
 * from server.js and utils/riskEngine.js. `trigger` links a reading to the
 * payout it would start, and `scene` picks the picture.
 */
export const weatherCopy = {
  none: {
    level: "go",
    title: ["Good to ride", "राइड के लिए ठीक", "Ride ke liye theek"],
    text: ["Nothing outside would stop your work right now.", "अभी बाहर ऐसा कुछ नहीं जो काम रोके।", "Abhi bahar aisa kuch nahin jo kaam roke."],
  },
  heavy_rain: {
    level: "stop",
    trigger: "heavy-rain",
    scene: "rain",
    title: ["It's raining", "बारिश हो रही है", "Baarish ho rahi hai"],
    text: ["Stop somewhere dry. This counts as heavy rain.", "किसी सूखी जगह रुकें। यह तेज़ बारिश मानी जाएगी।", "Kisi sookhi jagah ruko. Yeh tez baarish maani jayegi."],
  },
  snowfall: {
    level: "stop",
    trigger: "heavy-rain",
    scene: "rain",
    title: ["It's snowing", "बर्फ गिर रही है", "Barf gir rahi hai"],
    text: ["Roads are slippery. This counts the same as heavy rain.", "सड़कें फिसलन भरी हैं। यह तेज़ बारिश जैसा माना जाएगा।", "Sadkein slippery hain. Yeh tez baarish jaisa maana jayega."],
  },
  extreme_heat: {
    level: "stop",
    trigger: "heatwave",
    scene: "heat",
    title: ["Too hot to work", "काम के लिए बहुत गर्मी", "Kaam ke liye bahut garmi"],
    text: ["Rest in the shade and drink water every 15 minutes.", "छांव में आराम करें और हर 15 मिनट पर पानी पिएं।", "Chhaon mein aaram karo aur har 15 minute par paani piyo."],
  },
  poor_aqi: {
    level: "stop",
    trigger: "aqi-spike",
    scene: "haze",
    title: ["The air is bad", "हवा खराब है", "Hawa kharab hai"],
    text: ["Wear a proper mask and keep rides under 30 minutes.", "अच्छा मास्क पहनें और राइड 30 मिनट से कम रखें।", "Achha mask pehno aur ride 30 minute se kam rakho."],
  },
  high_wind: {
    level: "warn",
    trigger: "zone-closure",
    scene: "wind",
    title: ["Strong wind", "तेज़ हवा", "Tez hawa"],
    text: ["Go slow on open roads. If your zone is shut, your plan pays.", "खुली सड़कों पर धीरे चलें। ज़ोन बंद हो तो प्लान भुगतान करता है।", "Khuli sadkon par dheere chalo. Zone band ho toh plan pay karta hai."],
  },
  moderate_heat: {
    level: "watch",
    scene: "heat",
    title: ["Hot, but workable", "गर्मी है, पर काम हो सकता है", "Garmi hai, par kaam ho sakta hai"],
    text: ["Keep water with you and rest every 45 minutes.", "पानी साथ रखें और हर 45 मिनट पर आराम करें।", "Paani saath rakho aur har 45 minute par aaram karo."],
  },
  low_humidity: {
    level: "watch",
    title: ["Very dry air", "हवा बहुत सूखी है", "Hawa bahut sookhi hai"],
    text: ["Drink more water than usual today.", "आज आम दिनों से ज़्यादा पानी पिएं।", "Aaj normal se zyada paani piyo."],
  },
};

const skyWords = [
  [/thunder/, ["Thunderstorm", "आंधी-तूफ़ान", "Thunderstorm"]],
  [/drizzle/, ["Drizzle", "बूंदाबांदी", "Boondabaandi"]],
  [/rain/, ["Rain", "बारिश", "Baarish"]],
  [/snow/, ["Snow", "बर्फ", "Barf"]],
  [/haze|smoke|dust|sand|ash/, ["Haze", "धुंध", "Dhund"]],
  [/mist|fog/, ["Fog", "कोहरा", "Kohra"]],
  [/cloud/, ["Cloudy", "बादल", "Baadal"]],
  [/clear/, ["Clear sky", "साफ आसमान", "Saaf aasmaan"]],
];

export function skyWord(condition) {
  const text = String(condition || "").toLowerCase();
  return skyWords.find(([pattern]) => pattern.test(text))?.[1] || ["Mixed weather", "मिला-जुला मौसम", "Mila-jula mausam"];
}

/** The 1 to 5 air quality scale the check uses. */
export const airWords = {
  1: ["Good", "अच्छी", "Achhi"],
  2: ["Fair", "ठीक", "Theek"],
  3: ["Moderate", "मध्यम", "Medium"],
  4: ["Poor", "खराब", "Kharab"],
  5: ["Very poor", "बहुत खराब", "Bahut kharab"],
};
