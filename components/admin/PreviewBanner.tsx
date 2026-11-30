"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Floating editorial notice shown on public portfolio pages ONLY when
 * an admin intentionally enabled Next.js Draft Mode. Automatically hidden
 * inside embedded /admin/publishing preview iframes.
 */
export default function PreviewBanner() {
  const pathname = usePathname() || "/";
  const [embedded, setEmbedded] = useState(true);

  useEffect(() => {
    try {
      setEmbedded(window.self !== window.top);
    } catch {
      setEmbedded(true);
    }
  }, []);

  if (pathname.startsWith("/admin") || embedded) return null;

  return (
    <aside
      aria-label="Draft preview notice"
      style={{
        position: "fixed",
        right: "1rem",
        bottom: "1rem",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        padding: "0.55rem 0.9rem",
        borderRadius: "6px",
        background: "#131412",
        color: "#faf9f5",
        border: "1px solid rgba(184, 89, 72, 0.6)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
        fontFamily: "var(--f-mono), ui-monospace, monospace",
        fontSize: "0.72rem",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
      }}
    >
      <span style={{ color: "#eb8c7a" }}>● Draft preview</span>
      <a
        href="/admin/publishing"
        style={{ color: "#faf9f5", textDecoration: "underline", textUnderlineOffset: "3px" }}
      >
        CMS
      </a>
      <a
        href={`/api/preview/disable?redirect=${encodeURIComponent(pathname)}`}
        style={{
          color: "#131412",
          background: "#faf9f5",
          padding: "0.22rem 0.55rem",
          borderRadius: "4px",
          textDecoration: "none",
          fontWeight: 600,
        }}
      >
        Exit preview
      </a>
    </aside>
  );
}
