// Prints NOTHING sensitive. Derives the IPv4 Session-pooler URL from the direct
// SUPABASE_DB_URL (same project ref + password) and tests which regional host works.
// Usage: node scripts/cms/pooler-url.mjs   → reports the working host only.
import pg from "pg";
import { need } from "./env.mjs";
const { SUPABASE_DB_URL } = need("SUPABASE_DB_URL");
export function poolerCandidates(direct) {
  const u = new URL(direct.replace(/^postgres(ql)?:/, "http:"));
  const ref = u.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/)?.[1];
  if (!ref) return [];
  const pw = u.password;
  return ["aws-0", "aws-1"].map((p) => `postgresql://postgres.${ref}:${pw}@${p}-ap-south-1.pooler.supabase.com:5432/postgres`);
}
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const url of poolerCandidates(SUPABASE_DB_URL)) {
    const host = new URL(url.replace("postgresql:", "http:")).hostname;
    const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 8000 });
    try { await c.connect(); await c.query("select 1"); console.log("WORKS:", host); await c.end(); process.exit(0); }
    catch (e) { console.log("no:", host, "-", e.code || e.message.split("\n")[0].replace(/postgres\.[^:]+:[^@]+@/, "***@")); await c.end().catch(() => {}); }
  }
  process.exit(1);
}
