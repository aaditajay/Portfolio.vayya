"use client";

import { usePathname } from "next/navigation";
import RichLine from "./RichLine";

export default function FooterHeadline({
  pageClosingLines,
  defaultLine,
}: {
  pageClosingLines: Record<string, string | null>;
  defaultLine: string;
}) {
  const pathname = usePathname() || "/";
  const slug = pathname === "/" ? "home" : pathname.replace(/^\//, "").split("/")[0];
  const line = (slug && pageClosingLines[slug]) || defaultLine;
  return <RichLine text={line} />;
}
