// End-to-end: admin edits a draft → clicks Publish in /admin → public page updates without
// a rebuild → clicks Restore → page reverts. Requires a `CMS_SOURCE=supabase` server on :3456.
// Leaves two labelled releases in history ("CMS e2e test", "Restore of v1").
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import puppeteer from "puppeteer-core";
import { need } from "./env.mjs";

const E = need("NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "CMS_ADMIN_EMAIL");
const BASE = process.env.BASE_URL ?? "http://localhost:3456";
const res = [];
const ok = (c, m) => { res.push(!!c); console.log(c ? "PASS" : "FAIL", m); };

// Admin session without knowing the password: a magic link generated with the secret key (never emailed).
const service = createClient(E.NEXT_PUBLIC_SUPABASE_URL, E.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const link = await service.auth.admin.generateLink({ type: "magiclink", email: E.CMS_ADMIN_EMAIL });
const jar = new Map();
const ssr = createServerClient(E.NEXT_PUBLIC_SUPABASE_URL, E.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  cookies: {
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    setAll: (list) => list.forEach(({ name, value }) => jar.set(name, value)),
  },
});
const v = await ssr.auth.verifyOtp({ type: "magiclink", token_hash: link.data.properties.hashed_token });
ok(!v.error && jar.size > 0, "admin session cookie created");

const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const p = await b.newPage();
const pub = await (await b.createBrowserContext()).newPage(); // separate, signed-out visitor
const tagline = async () => {
  await pub.goto(BASE + "/", { waitUntil: "load" });
  return pub.$eval(".hero__tagline", (e) => e.textContent.trim());
};
const original = await tagline();

await p.goto(BASE + "/admin", { waitUntil: "load" });
ok(new URL(p.url()).pathname === "/admin/login", "signed-out /admin redirects to /admin/login");

await b.setCookie(...[...jar].map(([name, value]) => ({ name, value, domain: "localhost", path: "/", sameSite: "Lax" })));
await p.goto(BASE + "/admin", { waitUntil: "load" });
ok(new URL(p.url()).pathname === "/admin" && (await p.$eval("h1", (e) => e.textContent)).includes("Portfolio CMS"), "admin overview loads when signed in");
ok((await p.content()).includes("Up to date"), "overview shows drafts in sync with live");

const marker = `${original} (CMS e2e ${Date.now() % 100000})`;
const edit = await ssr.from("site_settings").update({ tagline: marker }).eq("singleton", true).select();
ok(!edit.error && edit.data?.length === 1, "draft edited");
ok((await tagline()) === original, "draft is NOT visible on the public site before publishing");
await p.reload({ waitUntil: "load" });
ok((await p.content()).includes("Unpublished changes"), "overview flags unpublished changes");

await p.type('input[name="note"]', "CMS e2e test");
await p.click('form.adm-publish button[type="submit"]');
await p.waitForSelector(".adm-publish .adm-ok, .adm-publish .adm-error", { timeout: 20000 });
const msg = await p.$eval(".adm-publish .adm-ok, .adm-publish .adm-error", (e) => e.textContent);
ok(/Published release v\d+/.test(msg), `publish button: "${msg}"`);
ok((await tagline()) === marker, "public site shows the published change straight away (no rebuild)");

await ssr.from("site_settings").update({ tagline: original }).eq("singleton", true);
await p.reload({ waitUntil: "load" });
p.on("dialog", (d) => d.accept());
const items = await p.$$(".adm-list li");
let clicked = false;
for (const li of items) {
  if ((await li.evaluate((e) => e.textContent)).startsWith("v1 ·")) { await (await li.$("button")).click(); clicked = true; break; }
}
ok(clicked, "Restore button found for v1");
await p.waitForFunction(() => [...document.querySelectorAll(".adm-list button")].some((x) => x.textContent === "Restored"), { timeout: 20000 }).catch(() => {});
ok((await tagline()) === original, "Restore v1 reverts the public site");
await p.reload({ waitUntil: "load" });
ok((await p.content()).includes("Up to date"), "drafts and live are in sync again");

await b.close();
await ssr.auth.signOut();
const failed = res.filter((x) => !x).length;
console.log(`\n${res.length - failed}/${res.length} passed`);
process.exit(failed ? 1 : 0);
