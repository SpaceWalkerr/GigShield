import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const answer = (status, body, type = "application/json") => ({
  ok: status < 400,
  status,
  headers: new Headers(type ? { "content-type": type } : {}),
  json: async () => body,
});

let postToServer;

beforeEach(async () => {
  vi.resetModules();
  ({ postToServer } = await import("./api"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("the optional server", () => {
  it("returns what the server says", async () => {
    const fetch = vi.fn(async () => answer(200, { reply: "Hi" }));
    vi.stubGlobal("fetch", fetch);
    await expect(postToServer("/api/chat", { a: 1 })).resolves.toEqual({ reply: "Hi" });
    expect(fetch).toHaveBeenCalledWith("/api/chat", expect.objectContaining({ method: "POST", body: '{"a":1}' }));
  });

  it.each([
    ["an empty 405, as on Vercel without a server", async () => answer(405, null, null)],
    ["a web page instead of an answer", async () => answer(200, null, "text/html")],
    ["no connection", async () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("asks only once after %s", async (_name, reply) => {
    const fetch = vi.fn(reply);
    vi.stubGlobal("fetch", fetch);
    await expect(postToServer("/api/chat", {})).rejects.toThrow();
    await expect(postToServer("/api/automation/risk-check", {})).rejects.toThrow("a moment ago");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["https://server.example/", "https://server.example/api/chat"],
    ["/backend", "/backend/api/chat"],
    ["", "/api/chat"],
    ["dsa", "/api/chat"],
  ])("with the address %j asks %s", async (setting, expected) => {
    vi.resetModules();
    vi.stubEnv("VITE_API_URL", setting);
    const { getApiUrl } = await import("./api");
    expect(getApiUrl("/api/chat")).toBe(expected);
  });

  it("keeps asking a server that is there but had a problem", async () => {
    const fetch = vi.fn(async () => answer(500, { success: false }));
    vi.stubGlobal("fetch", fetch);
    await expect(postToServer("/api/chat", {})).rejects.toThrow("500");
    await expect(postToServer("/api/chat", {})).rejects.toThrow("500");
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
