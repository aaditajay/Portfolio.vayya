"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { signOutAction } from "@/app/admin/actions";
import { ADMIN_NAV, ADMIN_SECTION_BY_PATH } from "./nav-config";
import { StatusPill } from "./ui";

export default function AdminShell({
  userEmail,
  cmsSource,
  liveVersion,
  unpublished,
  children,
}: {
  userEmail: string;
  cmsSource: "files" | "supabase";
  liveVersion: number | null;
  unpublished: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname() || "/admin";
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const currentMeta = ADMIN_SECTION_BY_PATH[pathname];

  return (
    <div className="adm-shell">
      <div
        className={`adm-backdrop ${drawerOpen ? "is-open" : ""}`}
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`adm-aside ${drawerOpen ? "is-open" : ""}`} aria-label="Admin navigation">
        <div className="adm-brand">
          <Link href="/admin" className="adm-brand__mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/Icon.svg" alt="" width={36} height={21} />
            <span>
              <span className="adm-brand__title">Aadit Ajay</span>
              <span className="adm-brand__sub">Control Room</span>
            </span>
          </Link>
        </div>

        <nav className="adm-nav" aria-label="Dashboard sections">
          {ADMIN_NAV.map((group) => (
            <div key={group.group} className="adm-nav__group">
              <p className="adm-nav__heading">{group.group}</p>
              <ul className="adm-nav__list">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`adm-nav__link ${active ? "is-active" : ""}`}
                        aria-current={active ? "page" : undefined}
                      >
                        <span className="adm-nav__label">{item.label}</span>
                        {item.phase > 1 && <span className="adm-nav__tag">P{item.phase}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="adm-aside__foot">
          <span className="adm-user">{userEmail}</span>
          <form action={signOutAction}>
            <button className="adm-btn adm-btn--ghost adm-btn--sm" type="submit" style={{ width: "100%" }}>
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="adm-main">
        <div className="adm-topbar">
          <div className="adm-topbar__left">
            <button
              type="button"
              className="adm-menu-btn"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              Menu
            </button>
            <span className="adm-crumb">
              {currentMeta ? (
                <>
                  {currentMeta.group} / <strong>{currentMeta.item.label}</strong>
                </>
              ) : (
                <strong>Control Room</strong>
              )}
            </span>
          </div>

          <div className="adm-topbar__right">
            <StatusPill tone={unpublished ? "warn" : "sage"}>
              {liveVersion ? `v${liveVersion}` : "No release"} · {unpublished ? "Drafts pending" : "Synced"}
            </StatusPill>
            <StatusPill tone={cmsSource === "supabase" ? "muted" : "warn"}>Source: {cmsSource}</StatusPill>
            <a className="adm-link" href="/" target="_blank" rel="noopener noreferrer">
              View live ↗
            </a>
          </div>
        </div>

        <main className="adm-content">
          {cmsSource === "files" && (
            <div
              className="adm-card"
              role="status"
              style={{
                marginBottom: "1rem",
                padding: "0.8rem 1rem",
                borderColor: "rgba(224, 154, 108, 0.5)",
              }}
            >
              <p style={{ fontSize: "0.86rem", margin: 0 }}>
                <strong>Heads up:</strong> <code>CMS_SOURCE=files</code> is active in your server environment, so the
                public site is reading local code files instead of your published Supabase releases. Set{" "}
                <code>CMS_SOURCE=supabase</code> and restart the server to see published edits live, or use{" "}
                <Link href="/admin/publishing" className="adm-link">
                  Draft Preview
                </Link>
                .
              </p>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
