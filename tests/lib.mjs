// Shared helpers for the regression checks in tests/.
// Requires a running build: `npm run build && npm run start -- -p 3456`
// (or point BASE_URL elsewhere). Uses the locally installed Chrome.
import puppeteer from "puppeteer-core";

export const BASE = process.env.BASE_URL ?? "http://localhost:3456";
export const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export const PAGES = ["/", "/about", "/experience", "/projects", "/events", "/testimonials", "/contact"];
export const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function launch() {
  return puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    // Software WebGL so the liquid-glass carousel renders the same everywhere.
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--font-render-hinting=none"],
  });
}

/** Wait until fonts and every loaded image have settled. */
export async function settle(page, extra = 600) {
  await page.evaluate(async () => {
    // Never wait more than 8s in total (lazy images that never load would otherwise hang).
    const capped = (pr) => Promise.race([pr, new Promise((r) => setTimeout(r, 8000))]);
    await capped(document.fonts.ready);
    await capped(Promise.all(
      [...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; }))
    ));
    // Fully decode every image so screenshots never catch a half-resolution frame.
    await capped(Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await wait(extra);
}
