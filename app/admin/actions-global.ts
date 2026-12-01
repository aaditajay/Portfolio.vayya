"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import type { CrudResult } from "./actions-crud";

function str(v: unknown, max = 5000): string {
  return String(v ?? "").trim().slice(0, max);
}

function optStr(v: unknown, max = 5000): string | null {
  const s = str(v, max);
  return s.length ? s : null;
}

function validUrlOrPath(v: string | null): string | null | "invalid" {
  if (!v) return null;
  if (v.startsWith("/")) return v;
  try {
    const u = new URL(v);
    if (u.protocol === "http:" || u.protocol === "https:") return v;
    return "invalid";
  } catch {
    return "invalid";
  }
}

function cleanArray(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return list.map((x) => String(x ?? "").trim()).filter(Boolean);
}

export async function saveHomeHeroAction(input: {
  id: string;
  roles: string[];
  tagline: string;
  hero_image: string;
  hero_image_alt: string;
  hero_wordmark: string;
  resume_url: string | null;
  role_order: string[];
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const hero_image = validUrlOrPath(optStr(input.hero_image, 500));
  const resume_url = validUrlOrPath(optStr(input.resume_url, 500));
  if (!hero_image || hero_image === "invalid" || resume_url === "invalid") {
    return { ok: false, message: "Hero image and resume URL must start with '/', 'http://', or 'https://'." };
  }

  const { error } = await sb
    .from("site_settings")
    .update({
      roles: cleanArray(input.roles),
      tagline: str(input.tagline, 300),
      hero_image,
      hero_image_alt: str(input.hero_image_alt, 500),
      hero_wordmark: str(input.hero_wordmark, 40) || "AADIT.",
      resume_url,
      role_order: cleanArray(input.role_order),
    })
    .eq("id", input.id);

  if (error) return { ok: false, message: `Save failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved hero & role order to drafts." };
}

export async function savePageSectionAction(input: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_label: string | null;
  cta_href: string | null;
  item_limit: number | null;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const cta_href = validUrlOrPath(optStr(input.cta_href, 200));
  if (cta_href === "invalid") return { ok: false, message: "CTA link must be a relative path or http(s) URL." };

  const lim =
    typeof input.item_limit === "number" && Number.isFinite(input.item_limit) && input.item_limit > 0
      ? Math.floor(input.item_limit)
      : null;

  const { data, error } = await sb
    .from("page_sections")
    .update({
      eyebrow: str(input.eyebrow, 160),
      title: str(input.title, 300),
      subtitle: str(input.subtitle, 1000),
      cta_label: optStr(input.cta_label, 120),
      cta_href,
      item_limit: lim,
      is_visible: Boolean(input.is_visible),
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) return { ok: false, message: `Save failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Section saved to drafts.", data };
}

export async function saveSiteSettingsAction(input: {
  id: string;
  name: string;
  url: string;
  email: string;
  location: string;
  tagline: string;
  description: string;
  portrait_url: string;
  portrait_alt: string;
  placeholder_url: string;
  logo_url: string;
  resume_url: string | null;
  footer_copyright: string;
  seo_title: string;
  seo_title_template: string;
  closing_eyebrow: string;
  closing_line: string;
  closing_ask: string;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 120);
  const url = validUrlOrPath(optStr(input.url, 300));
  const portrait_url = validUrlOrPath(optStr(input.portrait_url, 500));
  const placeholder_url = validUrlOrPath(optStr(input.placeholder_url, 500));
  const logo_url = validUrlOrPath(optStr(input.logo_url, 500));
  const resume_url = validUrlOrPath(optStr(input.resume_url, 500));

  if (!name || !url || url === "invalid") return { ok: false, message: "Name and valid site URL are required." };
  if (!portrait_url || portrait_url === "invalid" || !placeholder_url || placeholder_url === "invalid" || !logo_url || logo_url === "invalid" || resume_url === "invalid") {
    return { ok: false, message: "Asset URLs and paths must start with '/', 'http://', or 'https://'." };
  }

  const { error } = await sb
    .from("site_settings")
    .update({
      name,
      url,
      email: str(input.email, 200),
      location: str(input.location, 200),
      tagline: str(input.tagline, 300),
      description: str(input.description, 600),
      portrait_url,
      portrait_alt: str(input.portrait_alt, 400),
      placeholder_url,
      logo_url,
      resume_url,
      footer_copyright: str(input.footer_copyright, 160),
      seo_title: str(input.seo_title, 200),
      seo_title_template: str(input.seo_title_template, 100),
      closing_eyebrow: str(input.closing_eyebrow, 100),
      closing_line: str(input.closing_line, 300),
      closing_ask: str(input.closing_ask, 300),
    })
    .eq("id", input.id);

  if (error) return { ok: false, message: `Save failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Site settings & SEO saved to drafts." };
}

export async function savePageCopyAction(input: {
  id: string;
  seo_title: string;
  seo_description: string;
  eyebrow: string;
  title: string;
  lede: string;
  closing_line: string | null;
  extra: Record<string, unknown>;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const { data, error } = await sb
    .from("page_copy")
    .update({
      seo_title: str(input.seo_title, 180),
      seo_description: str(input.seo_description, 500),
      eyebrow: str(input.eyebrow, 160),
      title: str(input.title, 300),
      lede: str(input.lede, 1500),
      closing_line: optStr(input.closing_line, 300),
      extra: input.extra ?? {},
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error) return { ok: false, message: `Save failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Page copy & metadata saved to drafts.", data };
}

export async function saveNavItemAction(input: {
  id?: string;
  label: string;
  href: string;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const label = str(input.label, 80);
  const href = validUrlOrPath(optStr(input.href, 200));
  if (!label || !href || href === "invalid") {
    return { ok: false, message: "Label and valid path/URL (starting with '/') are required." };
  }

  if (input.id) {
    const { data, error } = await sb
      .from("nav_items")
      .update({ label, href, is_visible: Boolean(input.is_visible) })
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved nav link "${label}".`, data };
  }

  const { data: maxRow } = await sb
    .from("nav_items")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const sort_order = typeof maxRow?.[0]?.sort_order === "number" ? maxRow[0].sort_order + 1 : 0;

  const { data, error } = await sb
    .from("nav_items")
    .insert({ label, href, is_visible: Boolean(input.is_visible), sort_order })
    .select("*")
    .single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Added nav link "${label}".`, data };
}

export async function saveSocialLinkAction(input: {
  id?: string;
  label: string;
  href: string;
  handle: string;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const label = str(input.label, 80);
  const href = validUrlOrPath(optStr(input.href, 300));
  const handle = str(input.handle, 120);
  if (!label || !href || href === "invalid") {
    return { ok: false, message: "Label and valid URL are required." };
  }

  if (input.id) {
    const { data, error } = await sb
      .from("social_links")
      .update({ label, href, handle, is_visible: Boolean(input.is_visible) })
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved "${label}".`, data };
  }

  const { data: maxRow } = await sb
    .from("social_links")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const sort_order = typeof maxRow?.[0]?.sort_order === "number" ? maxRow[0].sort_order + 1 : 0;

  const { data, error } = await sb
    .from("social_links")
    .insert({ label, href, handle, is_visible: Boolean(input.is_visible), sort_order })
    .select("*")
    .single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Added "${label}".`, data };
}

export async function saveUiCopyAction(id: string, uiCopy: Record<string, unknown>): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(uiCopy ?? {})) {
    if (typeof k === "string" && k.trim()) clean[k] = String(v ?? "").trim().slice(0, 300);
  }
  const { error } = await sb.from("site_settings").update({ ui_copy: clean }).eq("id", id);
  if (error) return { ok: false, message: `Save failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved all UI labels & micro-copy to drafts." };
}
