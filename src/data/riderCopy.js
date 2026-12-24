/** Choices a rider makes about how they work. Ids match utils/onboardingProfile.js. */
export const cities = ["New Delhi", "Mumbai", "Bengaluru", "Gurugram", "Noida", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"];

/** The cities Income Radar has zones for. */
export const mappedCities = new Set(["New Delhi", "Mumbai", "Bengaluru"]);

export const workPatterns = [
  { id: "full_time", name: ["Full time", "फुल टाइम", "Full time"], when: ["Most days, long hours", "ज़्यादातर दिन, लंबे घंटे", "Zyadatar din, lambe ghante"] },
  { id: "peak_hours", name: ["Rush hours", "रश के समय", "Rush hours"], when: ["Lunch and dinner", "लंच और डिनर", "Lunch aur dinner"] },
  { id: "flexible", name: ["When I can", "जब समय मिले", "Jab time mile"], when: ["It changes", "बदलता रहता है", "Badalta rehta hai"] },
  { id: "weekends", name: ["Weekends", "वीकेंड", "Weekends"], when: ["Mostly Saturday and Sunday", "ज़्यादातर शनिवार, रविवार", "Zyadatar Saturday, Sunday"] },
];

export const earningsBands = [
  { id: "under_6000", name: ["Under ₹6,000", "₹6,000 से कम", "₹6,000 se kam"] },
  { id: "6000_10000", name: ["₹6,000 to ₹10,000", "₹6,000 से ₹10,000", "₹6,000 se ₹10,000"] },
  { id: "10000_15000", name: ["₹10,000 to ₹15,000", "₹10,000 से ₹15,000", "₹10,000 se ₹15,000"] },
  { id: "above_15000", name: ["Over ₹15,000", "₹15,000 से ज़्यादा", "₹15,000 se zyada"] },
];
