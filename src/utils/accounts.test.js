import { afterEach, describe, expect, it, vi } from "vitest";

const load = async ({ on = "true", url = "https://abcdefghijklmnop.supabase.co", key = "a-key" } = {}) => {
  vi.resetModules();
  vi.stubEnv("VITE_ENABLE_BACKEND_PERSISTENCE", on);
  vi.stubEnv("VITE_SUPABASE_URL", url);
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", key);
  return import("./accounts");
};

afterEach(() => vi.unstubAllEnvs());

describe("rider accounts", () => {
  it("are on when switched on with a real project behind them", async () => {
    const { accountsOn, database } = await load();
    expect(accountsOn).toBe(true);
    expect(database).toEqual({ url: "https://abcdefghijklmnop.supabase.co", key: "a-key" });
  });

  it("stay off until they're switched on, even with a project", async () => {
    const { accountsOn, database } = await load({ on: "" });
    expect(accountsOn).toBe(false);
    expect(database).not.toBeNull();
  });

  it.each([
    ["no address", { url: "" }],
    ["no key", { key: " " }],
    ["a word instead of an address", { url: "dsa" }],
    ["the placeholder project", { url: "https://uzrhdhjasnofstqijvgq.supabase.co" }],
    ["the address from .env.example", { url: "https://your-project-ref.supabase.co" }],
  ])("stay off with %s", async (_name, env) => {
    const { accountsOn, database } = await load(env);
    expect(accountsOn).toBe(false);
    expect(database).toBeNull();
  });
});

describe("the database client", () => {
  it("starts even when the settings are junk", async () => {
    await load({ url: "dsa" });
    vi.spyOn(console, "info").mockImplementation(() => {});
    const { supabase } = await import("./supabase");
    await expect(supabase.auth.getSession()).resolves.toMatchObject({ data: { session: null } });
  });
});
