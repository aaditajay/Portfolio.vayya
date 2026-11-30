"use client";

import { useState } from "react";
import { PublishForm, RestoreButton } from "@/app/admin/PublishControls";
import { StatusPill } from "./ui";

const PREVIEW_ROUTES = [
  { href: "/", label: "Homepage" },
  { href: "/projects", label: "Projects" },
  { href: "/events", label: "Events" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/contact", label: "Contact" },
];

export type ReleaseSummary = {
  version: number;
  is_live: boolean;
  note: string | null;
  published_at: string;
  counts: { projects: number; events: number; orgs: number; testimonials: number };
};

export type DiffSection = {
  key: string;
  label: string;
  changed: boolean;
  liveCount: string;
  draftCount: string;
};

export default function PublishingWorkspace({
  liveVersion,
  unpublished,
  initialDraftActive,
  diffSections,
  releases,
}: {
  liveVersion: number | null;
  unpublished: boolean;
  initialDraftActive: boolean;
  diffSections: DiffSection[];
  releases: ReleaseSummary[];
}) {
  const [route, setRoute] = useState("/");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [mode, setMode] = useState<"draft" | "live">(initialDraftActive ? "draft" : "draft");
  const [frameRev, setFrameRev] = useState(0);
  const [draftCookieActive, setDraftCookieActive] = useState(initialDraftActive);

  const iframeSrc =
    mode === "draft"
      ? `/api/preview?redirect=${encodeURIComponent(route)}&rev=${frameRev}`
      : `${route}${route.includes("?") ? "&" : "?"}rev=${frameRev}`;

  const switchMode = async (nextMode: "draft" | "live") => {
    if (nextMode === "live") {
      await fetch("/api/preview/disable", { method: "POST" });
      setDraftCookieActive(false);
    } else {
      setDraftCookieActive(true);
    }
    setMode(nextMode);
    setFrameRev((r) => r + 1);
  };

  const changedSections = diffSections.filter((s) => s.changed);

  return (
    <div className="adm-stack" style={{ gap: "1.35rem" }}>
      <section className="adm-card">
        <div className="adm-row adm-row--between">
          <div>
            <h2>Atomic Release & Diff</h2>
            <p className="adm-muted">
              {unpublished
                ? `${changedSections.length} section(s) differ between your saved drafts and live release ${liveVersion ? `v${liveVersion}` : "(none)"}.`
                : `Your current drafts match live release v${liveVersion ?? 1}.`}
            </p>
          </div>
          <StatusPill tone={unpublished ? "warn" : "sage"}>
            {unpublished ? "Unpublished drafts" : "Synced with live"}
          </StatusPill>
        </div>

        <PublishForm />

        {changedSections.length > 0 && (
          <div className="adm-grid-2" style={{ gap: "0.6rem" }}>
            {changedSections.map((s) => (
              <div
                key={s.key}
                style={{
                  border: "1px solid rgba(224, 154, 108, 0.35)",
                  borderRadius: "5px",
                  padding: "0.6rem 0.85rem",
                  background: "var(--adm-bg)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{s.label}</span>
                <span className="adm-muted" style={{ fontFamily: "var(--f-mono), monospace", fontSize: "0.72rem" }}>
                  Live: {s.liveCount} → Draft: {s.draftCount}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="adm-card" style={{ gap: "0.9rem" }}>
        <div className="adm-row adm-row--between">
          <div>
            <h2>Interactive Preview</h2>
            <p className="adm-muted">
              Switch routes and viewports to inspect unpublished drafts or the live site before publishing.
            </p>
          </div>
          <div className="adm-row">
            <button
              type="button"
              className={`adm-btn adm-btn--sm ${mode === "draft" ? "adm-btn--accent" : "adm-btn--ghost"}`}
              onClick={() => void switchMode("draft")}
            >
              Draft Preview
            </button>
            <button
              type="button"
              className={`adm-btn adm-btn--sm ${mode === "live" ? "adm-btn--accent" : "adm-btn--ghost"}`}
              onClick={() => void switchMode("live")}
            >
              Live Release
            </button>
            <button
              type="button"
              className={`adm-btn adm-btn--sm ${viewport === "desktop" ? "adm-btn" : "adm-btn--ghost"}`}
              onClick={() => setViewport("desktop")}
            >
              Desktop
            </button>
            <button
              type="button"
              className={`adm-btn adm-btn--sm ${viewport === "mobile" ? "adm-btn" : "adm-btn--ghost"}`}
              onClick={() => setViewport("mobile")}
            >
              390px
            </button>
          </div>
        </div>

        <div className="adm-row adm-row--between">
          <div className="adm-row" style={{ gap: "0.35rem" }}>
            {PREVIEW_ROUTES.map((r) => (
              <button
                key={r.href}
                type="button"
                className={`adm-btn adm-btn--sm ${route === r.href ? "adm-btn--accent" : "adm-btn--ghost"}`}
                onClick={() => {
                  setRoute(r.href);
                  if (mode === "draft") setDraftCookieActive(true);
                }}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="adm-row">
            <button
              type="button"
              className="adm-btn adm-btn--ghost adm-btn--sm"
              onClick={() => setFrameRev((r) => r + 1)}
            >
              Reload frame
            </button>
            <a
              className="adm-btn adm-btn--ghost adm-btn--sm"
              href={`/api/preview?redirect=${encodeURIComponent(route)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open draft tab ↗
            </a>
            {draftCookieActive && (
              <a
                className="adm-btn adm-btn--ghost adm-btn--sm"
                href="/api/preview/disable?redirect=/admin/publishing"
              >
                Exit draft mode
              </a>
            )}
          </div>
        </div>

        <div className="adm-preview-shell">
          <iframe
            title={`Portfolio ${mode} preview (${route})`}
            src={iframeSrc}
            className={`adm-preview-frame ${viewport === "mobile" ? "adm-preview-frame--mobile" : ""}`}
          />
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-row adm-row--between">
          <h2>Release History & Rollback</h2>
          <span className="adm-muted" style={{ fontSize: "0.85rem" }}>
            {releases.length} version(s) recorded
          </span>
        </div>

        <ul className="adm-list">
          {releases.map((r) => (
            <li key={r.version}>
              <div>
                <strong>v{r.version}</strong>
                {r.is_live && (
                  <StatusPill tone="sage" className="adm-pill--inline">
                    live
                  </StatusPill>
                )}
                {r.note && <> — {r.note}</>}
                <div className="adm-muted" style={{ fontSize: "0.8rem" }}>
                  {new Date(r.published_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} ·{" "}
                  {r.counts.projects} projects · {r.counts.events} events · {r.counts.orgs} orgs
                </div>
              </div>
              {!r.is_live && <RestoreButton version={r.version} />}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
