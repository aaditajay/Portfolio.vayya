// Visual regression: full-page screenshots of every page at 3 widths,
// compared pixel-by-pixel against a stored baseline.
//   node tests/visual.mjs --update   capture a new baseline
//   node tests/visual.mjs            compare against it (exit 1 on any change)
// Screenshots use prefers-reduced-motion so animations are at rest and the
// result is deterministic. Diffs are written to tests/visual/diff/.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { BASE, PAGES, VIEWPORTS, launch, settle, wait } from "./lib.mjs";

const ROOT = path.resolve("tests/visual");
const UPDATE = process.argv.includes("--update");
const dirOf = (k) => path.join(ROOT, k);
for (const k of ["baseline", "current", "diff"]) fs.mkdirSync(dirOf(k), { recursive: true });

const b = await launch();
let failures = 0;
for (const vp of VIEWPORTS) {
  const p = await b.newPage();
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  const pending = new Map();
  p.on("request", (r) => pending.set(r, Date.now()));
  p.on("requestfinished", (r) => pending.delete(r));
  p.on("requestfailed", (r) => pending.delete(r));
  process.removeAllListeners("unhandledRejection");
  process.on("unhandledRejection", (e) => {
    console.error("FATAL", e.message, "\npending:", [...pending.keys()].map((r) => `${r.resourceType()} ${r.url().slice(0, 160)}`));
    process.exit(1);
  });
  await p.setViewport({ width: vp.width, height: vp.height });
  for (const route of PAGES) {
    const name = `${vp.name}${route === "/" ? "-home" : route.replace(/\//g, "-")}.png`;
    try {
      await p.goto(BASE + route, { waitUntil: "load" });
    } catch (e) {
      console.error("FATAL", name, e.message, "\npending:", [...pending.keys()].map((r) => `${r.resourceType()} ${r.url().slice(0, 160)} (${Math.round((Date.now() - pending.get(r)) / 1000)}s)`));
      process.exit(1);
    }
    // Walk the page so lazy images and scroll-driven pieces initialise, then return to top.
    await p.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 40)); }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await settle(p, 1200);
    // The WebGL glass carousel redraws every frame and the arc's rotated cards
    // resample slightly differently per run, so their *pixels* are masked here
    // (layout, captions and text are still compared). tests/smoke.mjs checks
    // that both carousels render and respond.
    await p.addStyleTag({ content: ".lgc canvas, .acc-card { visibility: hidden !important; }" });
    await wait(100);
    const height = await p.evaluate(() => document.documentElement.scrollHeight);
    const shot = Buffer.from(await p.screenshot({ captureBeyondViewport: true, clip: { x: 0, y: 0, width: vp.width, height } }));
    const target = path.join(dirOf(UPDATE ? "baseline" : "current"), name);
    fs.writeFileSync(target, shot);
    if (UPDATE) { console.log("baseline", name); continue; }

    const basePath = path.join(dirOf("baseline"), name);
    if (!fs.existsSync(basePath)) { console.log("FAIL", name, "no baseline"); failures++; continue; }
    const a = PNG.sync.read(fs.readFileSync(basePath));
    const c = PNG.sync.read(shot);
    if (a.width !== c.width || a.height !== c.height) {
      console.log("FAIL", name, `size changed ${a.width}x${a.height} -> ${c.width}x${c.height}`); failures++; continue;
    }
    const diff = new PNG({ width: a.width, height: a.height });
    const changed = pixelmatch(a.data, c.data, diff.data, a.width, a.height, { threshold: 0.1 });
    if (changed > 0) {
      fs.writeFileSync(path.join(dirOf("diff"), name), PNG.sync.write(diff));
      console.log("FAIL", name, `${changed} px differ`); failures++;
    } else console.log("PASS", name);
    await wait(50);
  }
  await p.close();
}
await b.close();
if (!UPDATE) console.log(failures ? `\n${failures} screenshot(s) changed` : "\nAll screenshots identical");
process.exit(failures ? 1 : 0);
