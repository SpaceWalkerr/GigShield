/**
 * The optional risk and chat server (server.js).
 *
 * VITE_API_URL points at it in production: a web address, or a path on this
 * site. Without one, requests go to this site's own /api, which Vite forwards
 * to port 3001 in development. Everything that uses the server also works
 * without it.
 */
const setting = (import.meta.env.VITE_API_URL || "").trim();
const serverUrl = /^(https?:\/\/|\/)/.test(setting) ? setting.replace(/\/+$/, "") : "";

export const getApiUrl = (path) => `${serverUrl}${path.startsWith("/") ? path : `/${path}`}`;

const waitMs = 6000;
const restMs = 5 * 60 * 1000;
let restUntil = 0;

/**
 * POST JSON and get JSON back. Throws when the server is missing, too slow or
 * unhappy. A missing server isn't asked again for five minutes, so nobody waits
 * for it twice.
 */
export async function postToServer(path, body) {
  if (Date.now() < restUntil) throw new Error("The server didn't answer a moment ago");

  let response;
  try {
    response = await fetch(getApiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout?.(waitMs),
    });
  } catch (error) {
    restUntil = Date.now() + restMs;
    throw error;
  }

  const isJson = response.headers.get("content-type")?.includes("json");
  if (!isJson) {
    // A web page or an empty reply means there is no server behind this address
    restUntil = Date.now() + restMs;
    throw new Error(`No server at ${getApiUrl(path)} (${response.status})`);
  }
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  return response.json();
}
