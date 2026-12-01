/**
 * getSiteContent() — the only way pages/components obtain editable content.
 *
 * CMS_SOURCE=files    → content/*.ts (unchanged legacy behaviour)
 * CMS_SOURCE=supabase → the LIVE release snapshot (public.releases where is_live),
 *                       read with the public key (RLS: anyone may read the live
 *                       release only; drafts are never readable here).
 *                       Cached under the "cms" tag; Publish calls updateTag("cms"),
 *                       with a 60 s time-based safety net.
 *
 * When Next.js Draft Mode is enabled AND the visitor holds a verified admin session,
 * getSiteContent() returns public.build_snapshot() directly from Supabase drafts.
 */
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import { defaultHomeSections, defaultPages, defaultSiteExtras, defaultUiCopy, filesContent } from "./files-source";
import type { SiteContent } from "./types";
import fallback from "./fallback-release.json";

export const CMS_TAG = "cms";
export const cmsSource = (): "files" | "supabase" => (process.env.CMS_SOURCE === "supabase" ? "supabase" : "files");

type LiveRelease = { version: number; snapshot: SiteContent };

const fetchLiveRelease = unstable_cache(
  async (): Promise<LiveRelease | null> => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) throw new Error("Supabase env vars missing");
    const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await sb.from("releases").select("version, snapshot").eq("is_live", true).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as LiveRelease | null) ?? null;
  },
  ["cms-live-release"],
  { tags: [CMS_TAG], revalidate: 60 },
);

export const getLiveRelease = cache(async (): Promise<LiveRelease | null> => {
  try {
    return await fetchLiveRelease();
  } catch (e) {
    console.error("[cms] live release unavailable:", (e as Error).message);
    return null;
  }
});

export async function isDraftPreviewActive(): Promise<boolean> {
  try {
    const dm = await draftMode();
    if (!dm.isEnabled) return false;
    const sb = await supabaseServer();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return false;
    const { data: isAdmin } = await sb.rpc("is_admin");
    return Boolean(isAdmin);
  } catch {
    return false;
  }
}

function mergeDefaults(raw: SiteContent): SiteContent {
  const mergedPages: NonNullable<SiteContent["pages"]> = { ...defaultPages };
  if (raw.pages) {
    for (const [slug, entry] of Object.entries(raw.pages)) {
      const def = defaultPages[slug];
      mergedPages[slug] = def
        ? { ...def, ...entry, extra: { ...def.extra, ...(entry.extra ?? {}) } }
        : entry;
    }
  }
  return {
    ...raw,
    site: {
      ...defaultSiteExtras,
      ...raw.site,
      uiCopy: { ...defaultUiCopy, ...(raw.site?.uiCopy ?? {}) },
    },
    homeSections: raw.homeSections?.length ? raw.homeSections : defaultHomeSections,
    pages: mergedPages,
  };
}

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const dm = await draftMode();
    if (dm.isEnabled) {
      const sb = await supabaseServer();
      const {
        data: { user },
      } = await sb.auth.getUser();
      if (user) {
        const { data: isAdmin } = await sb.rpc("is_admin");
        if (isAdmin) {
          const { data: snap } = await sb.rpc("build_snapshot");
          if (snap && typeof snap === "object") return mergeDefaults(snap as SiteContent);
        }
      }
    }
  } catch {
    /* Static generation / non-request context falls through to published/files source. */
  }

  if (cmsSource() === "files") return filesContent;
  const live = await getLiveRelease();
  if (live?.snapshot) return mergeDefaults(live.snapshot);
  const fb = fallback as { version: number | null; snapshot: SiteContent | null };
  if (fb.snapshot) return mergeDefaults(fb.snapshot);
  return filesContent;
});
