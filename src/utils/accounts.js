/**
 * Rider accounts, saved payouts and shared counts need a real Supabase project.
 *
 * VITE_ENABLE_BACKEND_PERSISTENCE switches them on; VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY say where the project is. If any of the three is
 * missing or a stand-in, every page uses what's kept on this phone and nothing
 * waits for a database that isn't there.
 */
const url = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

// The placeholder project from the demo's settings, and the one in .env.example
const standIns = ["uzrhdhjasnofstqijvgq", "your-project-ref"];

const real = /^https?:\/\/\S+$/.test(url) && key !== "" && !standIns.some((name) => url.includes(name));

/** Address and key of the project, or null when there isn't a real one. */
export const database = real ? { url, key } : null;

export const accountsOn = import.meta.env.VITE_ENABLE_BACKEND_PERSISTENCE === "true" && real;
