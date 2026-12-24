/** Every place a rider can go, in one list. */
export const siteLinks = [
  { path: "/product", label: ["How it works", "कैसे काम करता है", "Kaise kaam karta hai"] },
  { path: "/triggers", label: ["What's covered", "क्या कवर है", "Kya cover hai"] },
  { path: "/pricing", label: ["Plans", "प्लान", "Plans"] },
  { path: "/income-radar", label: ["Income Radar", "इनकम रडार", "Income Radar"] },
];

export const coverLinks = [
  { path: "/dashboard", label: ["My cover", "मेरा कवर", "Mera cover"] },
  { path: "/payout-history", label: ["Payouts", "भुगतान", "Payouts"] },
  { path: "/predictive-history", label: ["Forecasts", "पूर्वानुमान", "Forecasts"] },
  { path: "/community-heatmap", label: ["Community map", "राइडर मैप", "Community map"] },
  { path: "/team-protection", label: ["Team cover", "टीम कवर", "Team cover"] },
  { path: "/trust-center", label: ["Trust centre", "भरोसा केंद्र", "Trust centre"] },
  { path: "/profile", label: ["Profile", "प्रोफ़ाइल", "Profile"] },
];

export const moreLinks = [
  { path: "/fraud-guard", label: ["Fraud checks", "धोखाधड़ी जांच", "Fraud checks"] },
  { path: "/judge-demo", label: ["Judge demo", "जज डेमो", "Judge demo"] },
  { path: "/admin-ops", label: ["Operations", "ऑपरेशन्स", "Operations"] },
];

const appPaths = new Set([...coverLinks.map((item) => item.path), "/payout", "/payout-received", "/admin-ops"]);

export function isAppPath(pathname) {
  return appPaths.has(pathname);
}

const otherTitles = {
  "/get-protected": ["Get covered", "कवर लें", "Cover lo"],
  "/payout": ["Get a payout", "भुगतान लें", "Payout lo"],
  "/payout-received": ["Receipt", "रसीद", "Receipt"],
};

/** The page's name for the browser tab. The home page has none of its own. */
export function pageName(pathname) {
  return [...siteLinks, ...coverLinks, ...moreLinks].find((item) => item.path === pathname)?.label || otherTitles[pathname] || null;
}

/** A page can sit under a menu item without being it. */
const parents = {
  "/fraud-guard": "/triggers",
  "/payout": "/payout-history",
  "/payout-received": "/payout-history",
};

export function isActive(path, pathname) {
  return pathname === path || parents[pathname] === path;
}
