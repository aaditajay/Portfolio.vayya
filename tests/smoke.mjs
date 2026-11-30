// Functional regression checks: routes, interactions, accessibility basics.
// Usage: node tests/smoke.mjs   (exit code 1 if any check fails)
import { BASE, launch, wait } from "./lib.mjs";

const results = [];
const ok = (cond, msg) => { results.push([!!cond, msg]); console.log(cond ? "PASS" : "FAIL", msg); };

const b = await launch();
const p = await b.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
// Diagnostics: if a navigation ever times out, show which requests were still open.
const pending = new Map();
p.on("request", (r) => pending.set(r, Date.now()));
p.on("requestfinished", (r) => pending.delete(r));
p.on("requestfailed", (r) => pending.delete(r));
process.on("unhandledRejection", (e) => {
  console.error("FATAL", e.message, "\npending:", [...pending.keys()].map((r) => `${r.resourceType()} ${r.url().slice(0, 140)}`));
  process.exit(1);
});
await p.setViewport({ width: 1440, height: 900 });

// --- Routes
for (const r of ["/", "/about", "/experience", "/projects", "/events", "/testimonials", "/contact", "/sitemap.xml", "/robots.txt", "/icon.svg", "/opengraph-image.jpg"]) {
  const res = await p.goto(BASE + r, { waitUntil: "domcontentloaded" });
  ok(res.status() === 200, `route ${r} -> ${res.status()}`);
}
ok((await p.goto(BASE + "/does-not-exist")).status() === 404, "unknown route -> 404");

// --- Metadata
await p.goto(BASE + "/projects", { waitUntil: "networkidle2" });
ok((await p.title()) === "Projects — Aadit Ajay", "page title template");
ok(!!(await p.$('meta[property="og:image"]')), "og:image present");

// --- Home
await p.goto(BASE + "/", { waitUntil: "networkidle2" });
ok((await p.$$eval(".hero__roles li", (e) => e.length)) === 3, "hero shows 3 roles");
ok(await p.$eval(".hero__btn", (a) => a.textContent.includes("Resume") && a.getAttribute("href") !== "#"), "resume button links to file");
ok((await p.$$(".xp__row")).length === 9, "home experience list shows 9 roles");
ok((await p.$$(".acc-card")).length > 0, "project arc renders cards");
ok(!!(await p.$(".lgc canvas, .lgc-fallback")), "events carousel renders (WebGL or fallback)");
const hasTq = !!(await p.$(".tq"));
if (hasTq) ok(!!(await p.$(".tq__quote")), "testimonial rotator renders");
else console.log("SKIP testimonial rotator (no published testimonials — hidden by design)");
const broken = await p.$$eval("img", (is) => is.filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map((i) => i.src));
ok(broken.length === 0, "no broken eager images " + broken.join(" "));

// Arc rolls on scroll
const capBefore = await p.$eval(".acc-title", (e) => e.textContent);
await p.evaluate(() => {
  const t = document.querySelector(".acc-track");
  window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 72 + t.offsetHeight * 0.4, behavior: "instant" });
});
await wait(2500);
const capAfter = await p.$eval(".acc-title", (e) => e.textContent);
ok(capAfter !== capBefore, `arc rolls on scroll (${capBefore} -> ${capAfter})`);

if (hasTq) {
// Testimonials prev/next
await p.evaluate(() => document.querySelector(".tq").scrollIntoView({ block: "center" }));
await wait(500);
const t1 = await p.$eval(".tq__count", (e) => e.textContent.trim());
await p.click(".tq__nav button:last-child"); await wait(500);
const t2 = await p.$eval(".tq__count", (e) => e.textContent.trim());
ok(t1 !== t2, `testimonial next button (${t1} -> ${t2})`);

}

// --- Experience dossier
await p.goto(BASE + "/experience", { waitUntil: "networkidle2" });
const expanded = () => p.$$eval(".record__head", (els) => els.map((e) => e.getAttribute("aria-expanded")));
ok((await expanded()).join() === "true,false,false,false,false", "dossier: first record open");
await p.click("#purple-movement-toggle"); await wait(300);
ok((await expanded()).join() === "false,false,false,false,true", "dossier: one open at a time");
await p.click("#purple-movement-toggle"); await wait(300);
ok((await expanded()).every((v) => v === "false"), "dossier: toggle closes");
await p.goto(BASE + "/experience#mulearn-sbc", { waitUntil: "networkidle2" }); await wait(400);
ok((await expanded())[1] === "true", "dossier: hash deep link opens record");

// --- Projects / Events detail pages
await p.goto(BASE + "/projects", { waitUntil: "networkidle2" });
ok((await p.$$("article.entry")).length === 5, "projects page lists 5 projects");
const ratios = await p.$$eval(".acc-card", (els) => els.map((e) => e.offsetWidth / e.offsetHeight));
ok(ratios.every((r) => Math.abs(r - 16 / 9) < 0.02), "arc cards are 16:9");
await p.goto(BASE + "/events", { waitUntil: "networkidle2" });
ok((await p.$$("article.entry")).length === 7, "events page lists 7 events");
ok((await p.$$(".more-list li")).length === 4, "events page lists 4 campus programmes");

// --- Mobile menu
await p.setViewport({ width: 390, height: 844 });
await p.goto(BASE + "/", { waitUntil: "networkidle2" });
ok(await p.$eval("#mobile-menu", (e) => e.hidden), "mobile menu hidden initially");
await p.click(".nav__toggle"); await wait(300);
ok(!(await p.$eval("#mobile-menu", (e) => e.hidden)), "mobile menu opens");
ok(await p.evaluate(() => !!document.activeElement?.closest("#mobile-menu")), "focus moves into menu");
await p.keyboard.press("Escape"); await wait(200);
ok(await p.$eval("#mobile-menu", (e) => e.hidden), "Escape closes menu");
await p.click(".nav__toggle"); await wait(300);
await Promise.all([p.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {}), p.click('#mobile-menu a[href="/events"]')]);
await wait(800);
ok(p.url().endsWith("/events") && (await p.$eval("#mobile-menu", (e) => e.hidden)), "menu link navigates and closes");

// --- Contact & links
await p.setViewport({ width: 1440, height: 900 });
await p.goto(BASE + "/contact", { waitUntil: "networkidle2" });
ok((await p.$$eval("a", (as) => as.map((a) => a.getAttribute("href")))).includes("mailto:aaditajay@gmail.com"), "mailto link");
ok(await p.$$eval('a[href^="http"]', (as) => as.every((a) => a.target === "_blank" && a.rel.includes("noopener"))), "external links open safely");

// --- Reduced motion & no-JS
const p2 = await b.newPage();
await p2.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
await p2.goto(BASE + "/about", { waitUntil: "networkidle2" });
ok(await p2.$$eval(".reveal", (els) => els.every((e) => getComputedStyle(e).opacity === "1")), "reduced motion: reveals visible");
const p3 = await b.newPage();
await p3.setJavaScriptEnabled(false);
await p3.goto(BASE + "/about", { waitUntil: "networkidle2" });
ok(await p3.$$eval(".reveal", (els) => els.every((e) => getComputedStyle(e).opacity === "1")), "no-JS: content visible");

// --- Horizontal overflow at every width
for (const w of [320, 390, 768, 1024, 1440]) {
  await p.setViewport({ width: w, height: 900 });
  for (const r of ["/", "/about", "/experience", "/projects", "/events", "/testimonials", "/contact"]) {
    await p.goto(BASE + r, { waitUntil: "networkidle2" });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) ok(false, `no horizontal overflow ${r} @${w} (+${over}px)`);
  }
}
ok(true, "horizontal overflow sweep finished (failures listed above if any)");

ok(errors.length === 0, "no uncaught page errors " + errors.slice(0, 3).join(" | "));
await b.close();

const failed = results.filter(([c]) => !c).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
