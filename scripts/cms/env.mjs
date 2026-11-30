// Loads .env.local and exposes required variables without ever printing values.
import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
export function need(...names) {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length) { console.error("Missing in .env.local:", missing.join(", ")); process.exit(1); }
  return Object.fromEntries(names.map((n) => [n, process.env[n]]));
}
export const redact = (s) => String(s).replace(/postgres(ql)?:\/\/[^@]+@/g, "postgresql://***@");

// Supabase's direct host (db.<ref>.supabase.co) is IPv6-only. On IPv4 networks use the
// Session pooler instead — same project and password, derived in memory, never written out.
{
  const raw = process.env.SUPABASE_DB_URL;
  const m = raw && raw.match(/^postgres(?:ql)?:\/\/postgres:([^@]+)@db\.([a-z0-9]+)\.supabase\.co:5432\/postgres/);
  if (m) process.env.SUPABASE_DB_URL = `postgresql://postgres.${m[2]}:${m[1]}@aws-0-ap-south-1.pooler.supabase.com:5432/postgres`;
}
