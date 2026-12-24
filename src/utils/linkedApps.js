/** The four delivery apps GigShield can link. */
export const linkableApps = ["Zomato", "Swiggy", "Blinkit", "Zepto"];

/** Older sessions spell app names several ways; keep only the ones we support. */
export function readLinkedApps(session) {
  const saved = Array.isArray(session?.platforms) ? session.platforms : [];
  const known = saved
    .map((name) => String(name).toLowerCase().replace(/[^a-z]/g, ""))
    .map((name) => linkableApps.find((app) => app.toLowerCase() === name))
    .filter(Boolean);
  return [...new Set(known)];
}

/** The sign-up form's single answer as a list of names. */
export function appsFromSignup(platform) {
  if (platform === "both") return ["Zomato", "Swiggy"];
  return linkableApps.filter((app) => app.toLowerCase() === platform);
}
