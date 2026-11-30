import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

function safeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return "/admin/publishing";
  }
  return raw;
}

export async function GET(req: NextRequest) {
  const dm = await draftMode();
  dm.disable();
  const target = safeRedirectPath(req.nextUrl.searchParams.get("redirect"));
  return NextResponse.redirect(new URL(target, req.url));
}

export async function POST() {
  const dm = await draftMode();
  dm.disable();
  return NextResponse.json({ ok: true });
}
