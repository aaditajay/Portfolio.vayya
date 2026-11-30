// Regenerates lib/cms/fallback-release.json from the LIVE release (never hand-edited).
// Runs automatically before `npm run build` and `npm run dev`. Never fails the build:
// if Supabase can't be reached, the previous fallback file is kept.
import fs from "node:fs";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
config({ path: ".env.local", quiet: true });
const FILE = "lib/cms/fallback-release.json";
const keep = () => { if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ version: null, snapshot: null }) + "\n"); };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (process.env.CMS_SOURCE !== "supabase" || !url || !key) { keep(); process.exit(0); }
try {
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb.from("releases").select("version, snapshot").eq("is_live", true).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) { console.warn("[cms] no live release yet; keeping previous fallback"); keep(); process.exit(0); }
  fs.writeFileSync(FILE, JSON.stringify({ version: data.version, snapshot: data.snapshot }) + "\n");
  console.log(`[cms] fallback-release.json ← live release v${data.version}`);
} catch (e) {
  console.warn("[cms] could not refresh fallback:", e.message); keep();
}
