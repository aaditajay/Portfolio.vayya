import fs from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";

export type MediaCategory = "site" | "project" | "event" | "experience" | "testimonial" | "document";

export type MediaAssetItem = {
  id: string;
  source: "storage" | "local";
  url: string;
  storage_path: string;
  name: string;
  mime: string;
  bytes: number | null;
  alt: string;
  caption: string | null;
  category: MediaCategory;
  created_at: string | null;
};

export const MEDIA_CATEGORIES: MediaCategory[] = [
  "site",
  "project",
  "event",
  "experience",
  "testimonial",
  "document",
];

function inferLocalCategory(relUrl: string): MediaCategory {
  const lower = relUrl.toLowerCase();
  if (lower.endsWith(".pdf")) return "document";
  if (lower.includes("/projects/")) return "project";
  if (lower.includes("/events/")) return "event";
  if (lower.includes("/testimonials/")) return "testimonial";
  return "site";
}

function inferLocalMime(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  switch (ext) {
    case ".webp":
      return "image/webp";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".svg":
      return "image/svg+xml";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    case ".pdf":
      return "application/pdf";
    default:
      return "application/octet-stream";
  }
}

export function listLocalPublicAssets(): MediaAssetItem[] {
  const pubRoot = path.join(process.cwd(), "public");
  if (!fs.existsSync(pubRoot)) return [];

  const out: MediaAssetItem[] = [];
  const walk = (dir: string, relBase: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      const rel = `${relBase}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(full, rel);
      } else if (/\.(webp|png|jpe?g|gif|svg|avif|pdf)$/i.test(entry.name)) {
        const st = fs.statSync(full);
        out.push({
          id: `local:${rel}`,
          source: "local",
          url: rel,
          storage_path: rel,
          name: entry.name,
          mime: inferLocalMime(entry.name),
          bytes: st.size,
          alt: entry.name.replace(/\.[^.]+$/, ""),
          caption: "Bundled in /public",
          category: inferLocalCategory(rel),
          created_at: null,
        });
      }
    }
  };

  walk(pubRoot, "");
  return out.sort((a, b) => a.url.localeCompare(b.url));
}

export async function listAllMediaAssets(sb: SupabaseClient): Promise<MediaAssetItem[]> {
  const { data } = await sb.from("media").select("*").order("created_at", { ascending: false });

  const uploaded: MediaAssetItem[] = (data ?? []).map((row) => {
    const pub = sb.storage.from("media").getPublicUrl(row.storage_path).data.publicUrl;
    return {
      id: row.id as string,
      source: "storage",
      url: pub,
      storage_path: row.storage_path as string,
      name: path.basename(row.storage_path as string),
      mime: (row.mime as string) || "image/webp",
      bytes: typeof row.bytes === "number" ? row.bytes : null,
      alt: (row.alt as string) || "",
      caption: (row.caption as string | null) ?? null,
      category: (row.category as MediaCategory) || "site",
      created_at: (row.created_at as string | null) ?? null,
    };
  });

  return [...uploaded, ...listLocalPublicAssets()];
}

export async function findMediaReferences(sb: SupabaseClient, url: string, storagePath: string): Promise<string[]> {
  const refs: string[] = [];
  const matches = (candidate: string | null | undefined) => {
    if (!candidate) return false;
    return candidate === url || candidate === storagePath || candidate.endsWith(`/${storagePath}`);
  };

  const [{ data: projs }, { data: exps }, { data: events }, { data: tests }, { data: site }] = await Promise.all([
    sb.from("projects").select("name, image"),
    sb.from("experiments").select("name, image"),
    sb.from("events").select("title, image"),
    sb.from("testimonials").select("name, photo"),
    sb.from("site_settings").select("portrait_url, placeholder_url, resume_url").limit(1).maybeSingle(),
  ]);

  for (const p of projs ?? []) if (matches(p.image)) refs.push(`Project: ${p.name}`);
  for (const c of exps ?? []) if (matches(c.image)) refs.push(`Concept: ${c.name}`);
  for (const e of events ?? []) if (matches(e.image)) refs.push(`Event: ${e.title}`);
  for (const t of tests ?? []) if (matches(t.photo)) refs.push(`Testimonial: ${t.name}`);
  if (site) {
    if (matches(site.portrait_url)) refs.push("Site Settings: Portrait");
    if (matches(site.placeholder_url)) refs.push("Site Settings: Fallback image");
    if (matches(site.resume_url)) refs.push("Site Settings: Resume PDF");
  }
  return refs;
}
