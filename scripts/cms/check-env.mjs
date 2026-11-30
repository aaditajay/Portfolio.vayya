import { config } from "dotenv"; config({ path: ".env.local", quiet: true });
import pg from "pg"; import { createClient } from "@supabase/supabase-js";
const u = new URL(process.env.SUPABASE_DB_URL.replace(/^postgres(ql)?:/, "http:"));
console.log("db host kind:", u.hostname.includes("pooler") ? "pooler" : u.hostname.startsWith("db.") ? "direct" : "other", "port", u.port);
try { const c = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } }); await c.connect(); const r = await c.query("select current_user, version()"); console.log("db: OK", r.rows[0].current_user, r.rows[0].version.split(" ").slice(0,2).join(" ")); const t = await c.query("select count(*)::int n from information_schema.tables where table_schema='public'"); console.log("public tables:", t.rows[0].n); await c.end(); } catch (e) { console.log("db: FAIL", e.code || "", e.message.replace(/:[^@]*@/, ":***@")); }
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const { data, error } = await admin.auth.admin.listUsers();
if (error) console.log("secret key: FAIL", error.message); else { const me = data.users.find((x) => x.email?.toLowerCase() === process.env.CMS_ADMIN_EMAIL.toLowerCase()); console.log("secret key: OK, users:", data.users.length, "admin user exists:", !!me, "confirmed:", !!me?.email_confirmed_at); }
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
const s = await anon.auth.signUp({ email: `signup-probe-${Date.now()}@example.com`, password: "Probe-" + Math.random().toString(36) });
console.log("public sign-up:", s.error ? "BLOCKED (" + s.error.message + ")" : "ALLOWED — must be disabled!");
if (!s.error && s.data.user) await admin.auth.admin.deleteUser(s.data.user.id);
