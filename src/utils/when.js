/** "5 minutes ago" in the rider's language. Pass the t() from useT. */
export function ago(iso, t, now = Date.now()) {
  const at = new Date(iso || 0).getTime();
  if (!at) return "";
  const minutes = Math.max(0, Math.round((now - at) / 60000));
  if (minutes < 1) return t("just now", "अभी", "abhi");
  if (minutes < 60) return t(`${minutes} min ago`, `${minutes} मिनट पहले`, `${minutes} min pehle`);
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t(hours === 1 ? "1 hour ago" : `${hours} hours ago`, `${hours} घंटे पहले`, `${hours} ghante pehle`);
  return onDate(iso, t);
}

/** "24 Dec", or "24 Dec, 6:40 pm" with the time. */
export function onDate(iso, t, withTime = false) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.toLocaleDateString(t("en-IN", "hi-IN", "en-IN"), { day: "numeric", month: t("short", "long", "short") });
  return withTime ? `${day}, ${timeOf(iso)}` : day;
}

export function timeOf(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
}

/** Short weekday names, Sunday first like Date#getDay. */
export const weekdays = [
  ["Sun", "रवि", "Ravi"],
  ["Mon", "सोम", "Som"],
  ["Tue", "मंगल", "Mangal"],
  ["Wed", "बुध", "Budh"],
  ["Thu", "गुरु", "Guru"],
  ["Fri", "शुक्र", "Shukra"],
  ["Sat", "शनि", "Shani"],
];
