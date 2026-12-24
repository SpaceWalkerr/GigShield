/** City centres, used until a rider shares their location. */
export const cityPlaces = {
  "New Delhi": [28.6139, 77.209],
  Mumbai: [19.076, 72.8777],
  Bengaluru: [12.9716, 77.5946],
  Gurugram: [28.4595, 77.0266],
  Noida: [28.5355, 77.391],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Kolkata: [22.5726, 88.3639],
  Pune: [18.5204, 73.8567],
  Ahmedabad: [23.0225, 72.5714],
};

export function placeOf(city) {
  return cityPlaces[city] || cityPlaces["New Delhi"];
}

const hindiNames = {
  "New Delhi": "नई दिल्ली",
  Mumbai: "मुंबई",
  Bengaluru: "बेंगलुरु",
  Gurugram: "गुरुग्राम",
  Noida: "नोएडा",
  Hyderabad: "हैदराबाद",
  Chennai: "चेन्नई",
  Kolkata: "कोलकाता",
  Pune: "पुणे",
  Ahmedabad: "अहमदाबाद",
};

/** A city's name in the script the rider is reading. */
export function cityName(city, t) {
  return hindiNames[city] ? t(city, hindiNames[city], city) : city;
}
