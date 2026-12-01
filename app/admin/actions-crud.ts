"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";

export type CrudResult<T = unknown> = {
  ok: boolean;
  message: string;
  data?: T;
};

const REORDER_TABLES = new Set([
  "projects",
  "experiments",
  "events",
  "initiatives",
  "organisations",
  "roles",
  "outcomes",
  "education",
  "skill_groups",
  "certifications",
  "testimonials",
  "testimonial_slots",
  "nav_items",
  "social_links",
  "page_sections",
]);

function str(v: unknown, max = 5000): string {
  return String(v ?? "").trim().slice(0, max);
}

function optStr(v: unknown, max = 5000): string | null {
  const s = str(v, max);
  return s.length ? s : null;
}

function slugify(v: string): string {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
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

function cleanStrArray(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return list.map((x) => String(x ?? "").trim()).filter(Boolean);
}

function cleanPairs(list: unknown): { figure: string; label: string }[] | null {
  if (!Array.isArray(list)) return null;
  const out = list
    .map((x) => ({
      figure: String((x as { figure?: unknown })?.figure ?? "").trim(),
      label: String((x as { label?: unknown })?.label ?? "").trim(),
    }))
    .filter((p) => p.figure || p.label);
  return out.length ? out : null;
}

async function nextSortOrder(
  sb: Awaited<ReturnType<typeof requireAdmin>>["sb"],
  table: string,
  filter?: { col: string; val: string },
): Promise<number> {
  let q = sb.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1);
  if (filter) q = q.eq(filter.col, filter.val);
  const { data } = await q;
  return typeof data?.[0]?.sort_order === "number" ? data[0].sort_order + 1 : 0;
}

export async function reorderRowsAction(table: string, orderedIds: string[]): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  if (!REORDER_TABLES.has(table)) return { ok: false, message: "Unsupported table." };
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) return { ok: false, message: "No items to reorder." };

  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await sb.from(table).update({ sort_order: i }).eq("id", orderedIds[i]);
    if (error) return { ok: false, message: `Reorder failed: ${error.message}` };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Order updated in drafts." };
}

export async function toggleFlagAction(
  table: string,
  id: string,
  field: "is_visible" | "featured" | "needs_review",
  value: boolean,
): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  if (!REORDER_TABLES.has(table)) return { ok: false, message: "Unsupported table." };
  const { error } = await sb.from(table).update({ [field]: value }).eq("id", id);
  if (error) return { ok: false, message: `Update failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Draft updated." };
}

export async function deleteRowAction(table: string, id: string): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  if (!REORDER_TABLES.has(table)) return { ok: false, message: "Unsupported table." };
  const { error } = await sb.from(table).delete().eq("id", id);
  if (error) return { ok: false, message: `Delete failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Deleted from drafts." };
}

export async function duplicateRowAction(table: string, id: string): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  if (!REORDER_TABLES.has(table)) return { ok: false, message: "Unsupported table." };
  const { data: row, error } = await sb.from(table).select("*").eq("id", id).single();
  if (error || !row) return { ok: false, message: error?.message || "Record not found." };

  const copy: Record<string, unknown> = { ...row };
  delete copy.id;
  delete copy.created_at;
  delete copy.updated_at;
  delete copy.updated_by;
  copy.sort_order = await nextSortOrder(
    sb,
    table,
    table === "roles" && typeof copy.organisation_id === "string"
      ? { col: "organisation_id", val: copy.organisation_id }
      : undefined,
  );
  if (typeof copy.slug === "string") copy.slug = `${copy.slug}-copy-${Date.now().toString(36).slice(-4)}`;
  if (typeof copy.name === "string") copy.name = `${copy.name} (Copy)`;
  if (typeof copy.title === "string") copy.title = `${copy.title} (Copy)`;
  copy.is_visible = false;

  const { data: inserted, error: insErr } = await sb.from(table).insert(copy).select("*").single();
  if (insErr) return { ok: false, message: `Duplicate failed: ${insErr.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Duplicated as hidden draft.", data: inserted };
}

export type ProjectInput = {
  id?: string;
  updated_at?: string;
  slug: string;
  number: string;
  name: string;
  kicker: string;
  category: string;
  intro: string;
  problem: string;
  what: string;
  contribution: string | null;
  stack: string[];
  highlights: { figure: string; label: string }[] | null;
  image: string | null;
  github: string | null;
  live: string | null;
  pending: string[] | null;
  featured: boolean;
  is_visible: boolean;
  needs_review: boolean;
};

export async function saveProjectAction(input: ProjectInput): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 160);
  const slug = slugify(input.slug || name);
  if (!name || !slug) return { ok: false, message: "Project name and slug are required." };

  const github = validUrlOrPath(optStr(input.github, 400));
  const live = validUrlOrPath(optStr(input.live, 400));
  const image = validUrlOrPath(optStr(input.image, 500));
  if (github === "invalid" || live === "invalid" || image === "invalid") {
    return { ok: false, message: "Links and image paths must start with '/', 'http://', or 'https://'." };
  }

  const pendingArr = cleanStrArray(input.pending);
  const payload = {
    slug,
    number: str(input.number, 16) || "00",
    name,
    kicker: str(input.kicker, 240),
    category: str(input.category, 160),
    intro: str(input.intro, 2000),
    problem: str(input.problem, 4000),
    what: str(input.what, 4000),
    contribution: optStr(input.contribution, 2000),
    stack: cleanStrArray(input.stack),
    highlights: cleanPairs(input.highlights),
    image,
    github,
    live,
    pending: pendingArr.length ? pendingArr : null,
    featured: Boolean(input.featured),
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("projects").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: project was modified elsewhere. Reload and try again." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved "${name}" to drafts.`, data };
  }

  const sort_order = await nextSortOrder(sb, "projects");
  const { data, error } = await sb.from("projects").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created project "${name}".`, data };
}

export type ExperimentInput = {
  id?: string;
  updated_at?: string;
  slug: string;
  name: string;
  image: string;
  note: string;
  stack: string[];
  status: string;
  is_visible: boolean;
  needs_review: boolean;
};

export async function saveExperimentAction(input: ExperimentInput): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 160);
  const slug = slugify(input.slug || name);
  const image = validUrlOrPath(optStr(input.image, 500));
  if (!name || !slug) return { ok: false, message: "Concept name and slug are required." };
  if (!image || image === "invalid") return { ok: false, message: "A valid image URL or '/images/...' path is required." };

  const payload = {
    slug,
    name,
    image,
    note: str(input.note, 2000),
    stack: cleanStrArray(input.stack),
    status: str(input.status, 80) || "Concept",
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("experiments").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: concept modified elsewhere. Reload and try again." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved concept "${name}".`, data };
  }

  const sort_order = await nextSortOrder(sb, "experiments");
  const { data, error } = await sb.from("experiments").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created concept "${name}".`, data };
}

export type EventInput = {
  id?: string;
  updated_at?: string;
  slug: string;
  group_label: string | null;
  title: string;
  subtitle: string | null;
  date_label: string | null;
  location: string | null;
  organisation: string;
  role: string | null;
  about: string;
  contribution: string | null;
  facts: { figure: string; label: string }[] | null;
  image: string | null;
  featured: boolean;
  is_visible: boolean;
  needs_review: boolean;
};

export async function saveEventAction(input: EventInput): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const title = str(input.title, 200);
  const slug = slugify(input.slug || title);
  const organisation = str(input.organisation, 200);
  if (!title || !slug || !organisation) return { ok: false, message: "Title, slug, and organisation are required." };

  const image = validUrlOrPath(optStr(input.image, 500));
  if (image === "invalid") return { ok: false, message: "Image path must start with '/', 'http://', or 'https://'." };

  const payload = {
    slug,
    group_label: optStr(input.group_label, 120),
    title,
    subtitle: optStr(input.subtitle, 200),
    date_label: optStr(input.date_label, 160),
    location: optStr(input.location, 240),
    organisation,
    role: optStr(input.role, 240),
    about: str(input.about, 4000),
    contribution: optStr(input.contribution, 3000),
    facts: cleanPairs(input.facts),
    image,
    featured: Boolean(input.featured),
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("events").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: event modified elsewhere. Reload and try again." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved "${title}" to drafts.`, data };
  }

  const sort_order = await nextSortOrder(sb, "events");
  const { data, error } = await sb.from("events").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created event "${title}".`, data };
}

export async function renameEventGroupAction(oldName: string, newName: string): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const prev = str(oldName, 120);
  const next = str(newName, 120);
  if (!prev || !next) return { ok: false, message: "Both current and new group heading names are required." };
  if (prev === next) return { ok: true, message: "Group heading unchanged." };

  const { data, error } = await sb
    .from("events")
    .update({ group_label: next })
    .eq("group_label", prev)
    .select("*");
  if (error) return { ok: false, message: `Rename failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Renamed "${prev}" to "${next}" (${data?.length ?? 0} event(s) updated).`, data };
}

export async function saveInitiativeAction(input: {
  id?: string;
  updated_at?: string;
  name: string;
  role: string;
  date_label: string;
  summary: string;
  is_visible: boolean;
  needs_review: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 160);
  if (!name) return { ok: false, message: "Programme name is required." };

  const payload = {
    name,
    role: str(input.role, 180),
    date_label: str(input.date_label, 100),
    summary: str(input.summary, 2000),
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("initiatives").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: item modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved "${name}".`, data };
  }

  const sort_order = await nextSortOrder(sb, "initiatives");
  const { data, error } = await sb.from("initiatives").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created "${name}".`, data };
}

export async function saveOrganisationAction(input: {
  id?: string;
  updated_at?: string;
  slug: string;
  ref: string;
  name: string;
  short: string;
  category: string;
  since: string | null;
  until: string | null;
  status: "current" | "archived";
  description: string;
  involvement: string;
  initiatives: string[];
  annotation: string | null;
  is_visible: boolean;
  needs_review: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 180);
  const slug = slugify(input.slug || name);
  if (!name || !slug) return { ok: false, message: "Organisation name and slug are required." };

  const inits = cleanStrArray(input.initiatives);
  const payload = {
    slug,
    ref: str(input.ref, 32) || "REC-NEW",
    name,
    short: str(input.short, 200),
    category: str(input.category, 120),
    since: optStr(input.since, 60),
    until: optStr(input.until, 60),
    status: input.status === "archived" ? "archived" : "current",
    description: str(input.description, 3000),
    involvement: str(input.involvement, 3000),
    initiatives: inits.length ? inits : null,
    annotation: optStr(input.annotation, 200),
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("organisations").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: organisation modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved "${name}".`, data };
  }

  const sort_order = await nextSortOrder(sb, "organisations");
  const { data, error } = await sb.from("organisations").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created organisation "${name}".`, data };
}

export async function saveRoleAction(input: {
  id?: string;
  updated_at?: string;
  organisation_id: string;
  title: string;
  unit: string | null;
  location: string | null;
  start_label: string | null;
  end_label: string | null;
  status: "current" | "archived";
  note: string | null;
  points: string[];
  is_visible: boolean;
  needs_review: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const title = str(input.title, 180);
  if (!title || !input.organisation_id) return { ok: false, message: "Organisation and role title are required." };

  const pts = cleanStrArray(input.points);
  const payload = {
    organisation_id: input.organisation_id,
    title,
    unit: optStr(input.unit, 160),
    location: optStr(input.location, 180),
    start_label: optStr(input.start_label, 60),
    end_label: optStr(input.end_label, 60),
    status: input.status === "archived" ? "archived" : "current",
    note: optStr(input.note, 400),
    points: pts.length ? pts : null,
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("roles").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: role modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved role "${title}".`, data };
  }

  const sort_order = await nextSortOrder(sb, "roles", { col: "organisation_id", val: input.organisation_id });
  const { data, error } = await sb.from("roles").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Added role "${title}".`, data };
}

export async function saveOutcomeAction(input: {
  id?: string;
  updated_at?: string;
  figure: string;
  label: string;
  context: string;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const figure = str(input.figure, 40);
  const label = str(input.label, 200);
  if (!figure || !label) return { ok: false, message: "Figure and label are required." };

  const payload = { figure, label, context: str(input.context, 300), is_visible: Boolean(input.is_visible) };
  if (input.id) {
    let q = sb.from("outcomes").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: outcome modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Outcome saved.", data };
  }

  const sort_order = await nextSortOrder(sb, "outcomes");
  const { data, error } = await sb.from("outcomes").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Outcome added.", data };
}

export async function saveEducationAction(input: {
  id?: string;
  updated_at?: string;
  institution: string;
  degree: string;
  detail: string;
  years: string;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const institution = str(input.institution, 220);
  const degree = str(input.degree, 220);
  if (!institution || !degree) return { ok: false, message: "Institution and degree are required." };

  const payload = {
    institution,
    degree,
    detail: str(input.detail, 240),
    years: str(input.years, 80),
    is_visible: Boolean(input.is_visible),
  };

  if (input.id) {
    let q = sb.from("education").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: education entry modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Education entry saved.", data };
  }

  const sort_order = await nextSortOrder(sb, "education");
  const { data, error } = await sb.from("education").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Education entry added.", data };
}

export async function saveSkillGroupAction(input: {
  id?: string;
  updated_at?: string;
  group_name: string;
  items: string[];
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const group_name = str(input.group_name, 120);
  if (!group_name) return { ok: false, message: "Skill group name is required." };

  const payload = {
    group_name,
    items: cleanStrArray(input.items),
    is_visible: Boolean(input.is_visible),
  };

  if (input.id) {
    let q = sb.from("skill_groups").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: skill group modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved "${group_name}".`, data };
  }

  const sort_order = await nextSortOrder(sb, "skill_groups");
  const { data, error } = await sb.from("skill_groups").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created "${group_name}".`, data };
}

export async function saveCertificationAction(input: {
  id?: string;
  updated_at?: string;
  name: string;
  issuer: string;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 200);
  const issuer = str(input.issuer, 180);
  if (!name || !issuer) return { ok: false, message: "Certification name and issuer are required." };

  const payload = { name, issuer, is_visible: Boolean(input.is_visible) };
  if (input.id) {
    let q = sb.from("certifications").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: certification modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Certification saved.", data };
  }

  const sort_order = await nextSortOrder(sb, "certifications");
  const { data, error } = await sb.from("certifications").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Certification added.", data };
}

export async function saveTestimonialAction(input: {
  id?: string;
  updated_at?: string;
  quote: string;
  name: string;
  designation: string;
  organisation: string;
  context: string;
  photo: string | null;
  is_visible: boolean;
  needs_review: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const name = str(input.name, 140);
  const quote = str(input.quote, 2000);
  if (!name || !quote) return { ok: false, message: "Quote and author name are required." };

  const photo = validUrlOrPath(optStr(input.photo, 500));
  if (photo === "invalid") return { ok: false, message: "Photo path must start with '/', 'http://', or 'https://'." };

  const payload = {
    quote,
    name,
    designation: str(input.designation, 140),
    organisation: str(input.organisation, 140),
    context: str(input.context, 200),
    photo,
    is_visible: Boolean(input.is_visible),
    needs_review: Boolean(input.needs_review),
  };

  if (input.id) {
    let q = sb.from("testimonials").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: testimonial modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Saved testimonial from ${name}.`, data };
  }

  const sort_order = await nextSortOrder(sb, "testimonials");
  const { data, error } = await sb.from("testimonials").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Created testimonial from ${name}.`, data };
}

export async function saveTestimonialSlotAction(input: {
  id?: string;
  updated_at?: string;
  label: string;
  is_visible: boolean;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const label = str(input.label, 200);
  if (!label) return { ok: false, message: "Slot label is required." };

  const payload = { label, is_visible: Boolean(input.is_visible) };
  if (input.id) {
    let q = sb.from("testimonial_slots").update(payload).eq("id", input.id);
    if (input.updated_at) q = q.eq("updated_at", input.updated_at);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) return { ok: false, message: `Save failed: ${error.message}` };
    if (!data) return { ok: false, message: "Conflict: slot modified elsewhere." };
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Slot saved.", data };
  }

  const sort_order = await nextSortOrder(sb, "testimonial_slots");
  const { data, error } = await sb.from("testimonial_slots").insert({ ...payload, sort_order }).select("*").single();
  if (error) return { ok: false, message: `Create failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Slot added.", data };
}
