import type { ReactNode } from "react";
import { isDeepStrictEqual } from "node:util";
import { requireAdmin } from "@/lib/supabase/server";
import { cmsSource } from "@/lib/cms/get-content";
import AdminShell from "@/components/admin/AdminShell";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const { sb, user } = await requireAdmin();

  const [liveRes, draftRes] = await Promise.all([
    sb.from("releases").select("version, snapshot").eq("is_live", true).maybeSingle(),
    sb.rpc("build_snapshot"),
  ]);

  const live = liveRes.data;
  const unpublished = draftRes.data && live?.snapshot ? !isDeepStrictEqual(draftRes.data, live.snapshot) : !!draftRes.data;

  return (
    <AdminShell
      userEmail={user.email ?? "admin"}
      cmsSource={cmsSource()}
      liveVersion={live?.version ?? null}
      unpublished={unpublished}
    >
      {children}
    </AdminShell>
  );
}
