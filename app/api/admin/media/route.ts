import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { listAllMediaAssets } from "@/lib/cms/media";

export async function GET() {
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const assets = await listAllMediaAssets(sb);
  return NextResponse.json({ assets });
}
