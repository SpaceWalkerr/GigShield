import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reloadIfUpdated } from "./newVersion";

const home = (file) => `<script type="module" src="/assets/${file}"></script><div id="root"></div>`;
const serve = (reply) => vi.stubGlobal("fetch", vi.fn(reply));

beforeEach(() => {
  document.head.innerHTML = '<script type="module" src="/assets/index-old.js"></script>';
});
afterEach(() => {
  document.head.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("a page file that won't load", () => {
  it("loads the new version when the site was updated", async () => {
    serve(async () => ({ ok: true, text: async () => home("index-new.js") }));
    const reload = vi.fn();
    await expect(reloadIfUpdated({ reload })).resolves.toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["this tab already runs the newest version", async () => ({ ok: true, text: async () => home("index-old.js") })],
    ["there's no internet", async () => Promise.reject(new TypeError("Failed to fetch"))],
    ["the site is having trouble", async () => ({ ok: false, text: async () => "busy" })],
    ["something else answers, like a Wi-Fi sign-in page", async () => ({ ok: true, text: async () => "<h1>Hotel Wi-Fi</h1>" })],
  ])("stays put when %s", async (_name, reply) => {
    serve(reply);
    const reload = vi.fn();
    await expect(reloadIfUpdated({ reload })).resolves.toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
