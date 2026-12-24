/** What usually goes wrong in each zone, in three languages. Keys match utils/incomeRadar.js. */
export const zoneTrouble = {
  "AQI + traffic": ["Bad air and traffic", "खराब हवा और ट्रैफिक", "Kharab hawa aur traffic"],
  "Rain pockets": ["Patchy rain", "जगह-जगह बारिश", "Jagah-jagah baarish"],
  "Heat exposure": ["Open roads, strong heat", "खुली सड़कें, तेज़ गर्मी", "Khuli sadkein, tez garmi"],
  "Outage heavy": ["Apps go down often", "ऐप अक्सर बंद होते हैं", "Apps aksar band hote hain"],
  Waterlogging: ["Waterlogged roads", "सड़कों पर पानी", "Sadkon par paani"],
  "Platform saturation": ["Too many riders", "बहुत ज़्यादा राइडर", "Bahut zyada riders"],
  "Storm cells": ["Sudden storms", "अचानक आंधी", "Achanak aandhi"],
  "Heat pockets": ["Hot afternoons", "गर्म दोपहर", "Garam dopahar"],
  "Traffic bottlenecks": ["Traffic jams", "ट्रैफिक जाम", "Traffic jam"],
  "Storm delay": ["Storm delays", "आंधी से देरी", "Aandhi se deri"],
  "Late-night surge": ["Late-night rush", "देर रात की भीड़", "Late-night rush"],
  "Wind exposure": ["Strong wind", "तेज़ हवा", "Tez hawa"],
};

/** Same thresholds as buildIncomeRadar, in the rider's language. */
export function zoneAdvice(zone) {
  if (zone.incomeSafetyScore >= 72) {
    return ["Good base. Orders are steady and little goes wrong here.", "अच्छी जगह। ऑर्डर लगातार आते हैं और रुकावट कम है।", "Achhi jagah. Orders lagataar aate hain aur rukawat kam hai."];
  }
  if (zone.incomeSafetyScore >= 58) {
    return ["Fine for short stints. Keep your cover on.", "थोड़ी देर के लिए ठीक है। कवर चालू रखें।", "Thodi der ke liye theek hai. Cover chalu rakho."];
  }
  return ["Don't plan a long shift here without cover.", "बिना कवर यहां लंबी शिफ्ट न करें।", "Bina cover yahan lambi shift mat karo."];
}

/** Same thresholds as getTomorrowOutlook. */
export function outlookFor(score) {
  if (score >= 72) return { level: "stop", text: ["Trouble likely", "रुकावट के आसार", "Rukawat ke aasaar"] };
  if (score >= 56) return { level: "watch", text: ["Keep an eye out", "नज़र रखें", "Nazar rakho"] };
  return { level: "go", text: ["Looks steady", "ठीक दिख रहा है", "Theek dikh raha hai"] };
}

/** "6:00 PM - 9:00 PM" to "6 pm – 9 pm". */
export function niceWindow(text) {
  return String(text ?? "")
    .split(/\s*-\s*/)
    .map((part) => part.replace(":00", "").toLowerCase())
    .join(" – ");
}

export function windowStart(text) {
  return niceWindow(text).split(" – ")[0];
}
