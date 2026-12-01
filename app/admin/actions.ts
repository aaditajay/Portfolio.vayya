"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, supabaseServer } from "@/lib/supabase/server";
import { CMS_TAG } from "@/lib/cms/get-content";

export type ActionResult = { ok: boolean; message: string };

/** Publish all saved drafts as a new numbered release, then refresh the public site cache. */
export async function publishAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const note = String(form.get("note") ?? "").trim().slice(0, 200) || null;
  const { data, error } = await sb.rpc("publish_site", { note });
  if (error) return { ok: false, message: `Publish failed: ${error.message}` };
  updateTag(CMS_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Published release v${data}. The live site is updated.` };
}

/** Make an earlier release live again (recorded as a new release). */
export async function restoreAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const target = Number(form.get("version"));
  if (!Number.isInteger(target) || target < 1) return { ok: false, message: "Invalid version." };
  const { data, error } = await sb.rpc("restore_release", { target });
  if (error) return { ok: false, message: `Restore failed: ${error.message}` };
  updateTag(CMS_TAG);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Restored v${target} as release v${data}.` };
}

export async function signOutAction() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/admin/login");
}
