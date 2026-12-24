/**
 * After the site is updated, a tab that was already open asks for page files
 * that no longer exist. When that happens, look at the live home page: if it
 * runs a different build than this tab, load the new one. A page that failed
 * for another reason, such as no internet, keeps its own message.
 */
export async function reloadIfUpdated({ reload = () => window.location.reload() } = {}) {
  const running = document.querySelector('script[type="module"][src]')?.getAttribute("src");
  if (!running) return false;

  try {
    const response = await fetch(import.meta.env.BASE_URL, { cache: "no-store" });
    const page = response.ok ? await response.text() : "";
    if (!page.includes('id="root"') || page.includes(running)) return false;
  } catch {
    return false;
  }

  reload();
  return true;
}
