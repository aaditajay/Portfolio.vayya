"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Renders the public site chrome (nav, footer, smooth scroll) everywhere except /admin. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
