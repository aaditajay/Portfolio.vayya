"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import type { CrudResult } from "./actions-crud";
import { findMediaReferences, MEDIA_CATEGORIES, type MediaAssetItem, type MediaCategory } from "@/lib/cms/media";

const ALLOWED_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
  "application/pdf",
]);

const MAX_BYTES = 15 * 1024 * 1024;

function cleanFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = (dot >= 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const ext = (dot >= 0 ? name.slice(dot) : "").toLowerCase().replace(/[^a-z0-9.]/g, "");
  return `${base || "asset"}${ext || ".bin"}`;
}

export async function uploadMediaAction(formData: FormData): Promise<CrudResult<MediaAssetItem>> {
  const { sb } = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Please select a non-empty file." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, message: "File exceeds the 15 MB limit." };
  }
  if (!ALLOWED_MIMES.has(file.type)) {
    return { ok: false, message: `Unsupported file type: ${file.type || "unknown"}.` };
  }

  const rawCat = String(formData.get("category") || "site") as MediaCategory;
  const category: MediaCategory = MEDIA_CATEGORIES.includes(rawCat) ? rawCat : "site";
  const alt = String(formData.get("alt") || file.name.replace(/\.[^.]+$/, "")).trim().slice(0, 200);
  const caption = String(formData.get("caption") || "").trim().slice(0, 400) || null;

  const storagePath = `${category}/${Date.now()}-${cleanFileName(file.name)}`;
  const buf = new Uint8Array(await file.arrayBuffer());

  const { error: upErr } = await sb.storage.from("media").upload(storagePath, buf, {
    contentType: file.type,
    upsert: false,
  });
  if (upErr) {
    return { ok: false, message: `Upload failed: ${upErr.message}` };
  }

  const { data: row, error: dbErr } = await sb
    .from("media")
    .insert({
      storage_path: storagePath,
      mime: file.type,
      bytes: file.size,
      alt,
      caption,
      category,
    })
    .select("*")
    .single();

  if (dbErr) {
    await sb.storage.from("media").remove([storagePath]);
    return { ok: false, message: `Database record failed: ${dbErr.message}` };
  }

  const publicUrl = sb.storage.from("media").getPublicUrl(storagePath).data.publicUrl;
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message: `Uploaded ${file.name}.`,
    data: {
      id: row.id,
      source: "storage",
      url: publicUrl,
      storage_path: storagePath,
      name: storagePath.split("/").pop() || file.name,
      mime: row.mime,
      bytes: row.bytes,
      alt: row.alt,
      caption: row.caption,
      category: row.category,
      created_at: row.created_at,
    },
  };
}

export async function updateMediaMetaAction(input: {
  id: string;
  alt: string;
  caption: string | null;
  category: MediaCategory;
}): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const category: MediaCategory = MEDIA_CATEGORIES.includes(input.category) ? input.category : "site";
  const { error } = await sb
    .from("media")
    .update({
      alt: String(input.alt ?? "").trim().slice(0, 200),
      caption: String(input.caption ?? "").trim().slice(0, 400) || null,
      category,
    })
    .eq("id", input.id);

  if (error) return { ok: false, message: `Update failed: ${error.message}` };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Media metadata updated." };
}

export async function deleteMediaAction(id: string): Promise<CrudResult> {
  const { sb } = await requireAdmin();
  const { data: row, error } = await sb.from("media").select("*").eq("id", id).single();
  if (error || !row) return { ok: false, message: error?.message || "Media item not found." };

  const publicUrl = sb.storage.from("media").getPublicUrl(row.storage_path).data.publicUrl;
  const refs = await findMediaReferences(sb, publicUrl, row.storage_path);
  if (refs.length > 0) {
    return {
      ok: false,
      message: `Cannot delete — still referenced by ${refs.slice(0, 3).join(", ")}${refs.length > 3 ? ` (+${refs.length - 3} more)` : ""}.`,
    };
  }

  const { error: rmErr } = await sb.storage.from("media").remove([row.storage_path]);
  if (rmErr) return { ok: false, message: `Storage remove failed: ${rmErr.message}` };

  const { error: delErr } = await sb.from("media").delete().eq("id", id);
  if (delErr) return { ok: false, message: `Database delete failed: ${delErr.message}` };

  revalidatePath("/admin", "layout");
  return { ok: true, message: "Asset deleted from Storage and Media Library." };
}
