"use client";

import { useState } from "react";
import { savePageCopyAction, saveSiteSettingsAction, saveUiCopyAction } from "@/app/admin/actions-global";
import { defaultUiCopy } from "@/lib/cms/files-source";
import type { UiCopy } from "@/lib/cms/types";
import type { PageCopyRow } from "./AboutEditor";
import { ImageField, Toast, useUnsavedGuard, type ToastState } from "./EditorPrimitives";

export type GlobalSiteRow = {
  id: string;
  name: string;
  url: string;
  email: string;
  location: string;
  tagline: string;
  description: string;
  portrait_url: string;
  portrait_alt: string;
  placeholder_url: string;
  logo_url: string;
  resume_url: string | null;
  footer_copyright: string;
  seo_title: string;
  seo_title_template: string;
  closing_eyebrow: string;
  closing_line: string;
  closing_ask: string;
  ui_copy?: Partial<UiCopy> | null;
};

type Tab = "identity" | "pages" | "ui";

const UI_COPY_GROUPS: { title: string; fields: { key: keyof UiCopy; label: string; hint?: string }[] }[] = [
  {
    title: "Navigation & Home Hero",
    fields: [
      { key: "navMenuLabel", label: "Mobile Menu Button Label" },
      { key: "navCloseLabel", label: "Mobile Menu Close Label" },
      { key: "skipToContent", label: "Skip-to-Content Accessibility Label" },
      { key: "navFootNote", label: "Mobile Menu Footnote (blank = Location · Email)" },
      { key: "heroResumeLabel", label: "Hero Resume Button Label" },
      { key: "heroResumePendingTitle", label: "Hero Resume Disabled Tooltip" },
    ],
  },
  {
    title: "Experience & Dossier",
    fields: [
      { key: "dossierColNo", label: "Dossier Column: No." },
      { key: "dossierColOrg", label: "Dossier Column: Organisation" },
      { key: "dossierColCategory", label: "Dossier Column: Category" },
      { key: "dossierColRoles", label: "Dossier Column: Roles" },
      { key: "dossierColSince", label: "Dossier Column: Since" },
      { key: "dossierColStatus", label: "Dossier Column: Status" },
      { key: "dossierRoleSingular", label: "Role Count Singular (e.g. role)" },
      { key: "dossierRolePlural", label: "Role Count Plural (e.g. roles)" },
      { key: "dossierFileSummary", label: "Dossier Label: File summary" },
      { key: "dossierInvolvement", label: "Dossier Label: Involvement" },
      { key: "dossierPositionsHeld", label: "Dossier Label: Positions held" },
      { key: "dossierInitiatives", label: "Dossier Label: Initiatives on file" },
      { key: "dossierStartDate", label: "Missing Start Date Label" },
      { key: "dossierEndDate", label: "Missing End Date Label" },
      { key: "xpPresent", label: "Ongoing Date Word (Present)" },
      { key: "xpCurrent", label: "Home Experience Badge (Current)" },
      { key: "xpPast", label: "Home Experience Badge (Past)" },
      { key: "xpTbd", label: "Unknown Date Fallback (TBD)" },
      { key: "statusCurrent", label: "Status Stamp: current" },
      { key: "statusArchived", label: "Status Stamp: archived" },
      { key: "statusOngoing", label: "Status Stamp: ongoing" },
    ],
  },
  {
    title: "Projects",
    fields: [
      { key: "projectProblemLabel", label: "Project Label: The problem" },
      { key: "projectWhatLabel", label: "Project Label: What it does" },
      { key: "projectPartLabel", label: "Project Label: My part" },
      { key: "projectGithubLabel", label: "GitHub Link Label" },
      { key: "projectGithubPending", label: "Missing GitHub Notice" },
      { key: "projectLiveLabel", label: "Live Link Label" },
      { key: "projectLivePending", label: "Missing Live Demo Notice" },
      { key: "projectContributionPending", label: "Missing Contribution Fallback" },
      { key: "projectStackPending", label: "Missing Tech Stack Fallback" },
      { key: "projectPendingPrefix", label: "Pending Tags Prefix" },
      { key: "projectConceptsLabel", label: "Concepts Nav & Section Label" },
      { key: "projectModalCta", label: "Homepage Arc Modal Button" },
    ],
  },
  {
    title: "Events",
    fields: [
      { key: "eventDateLabel", label: "Event Label: Date" },
      { key: "eventRoleLabel", label: "Event Label: My role" },
      { key: "eventLocationLabel", label: "Event Label: Location" },
      { key: "eventContributionLabel", label: "Event Label: What I did" },
      { key: "eventRolePending", label: "Missing Event Role Fallback" },
      { key: "eventContributionPending", label: "Missing Event Contribution Fallback" },
      { key: "eventModalCta", label: "Homepage Carousel Modal Button" },
    ],
  },
  {
    title: "Testimonials, Contact & 404 Page",
    fields: [
      { key: "testimonialEmptySlot", label: "Empty Testimonial Card Text" },
      { key: "testimonialAwaitingPrefix", label: "Empty Testimonial Awaiting Prefix" },
      { key: "contactBasedInPrefix", label: "Contact Location Prefix (Based in)" },
      { key: "contactCopyLabel", label: "Copy Email Button Label" },
      { key: "contactCopiedLabel", label: "Copy Email Copied State Label" },
      { key: "notFoundEyebrow", label: "404 Eyebrow" },
      { key: "notFoundTitle", label: "404 Headline" },
      { key: "notFoundCta", label: "404 Back Link Text" },
    ],
  },
];

export default function SettingsEditor({
  initialSite,
  initialPages,
}: {
  initialSite: GlobalSiteRow;
  initialPages: PageCopyRow[];
}) {
  const [tab, setTab] = useState<Tab>("identity");
  const [site, setSite] = useState(initialSite);
  const [siteDirty, setSiteDirty] = useState(false);

  const [uiCopy, setUiCopy] = useState<UiCopy>({ ...defaultUiCopy, ...(initialSite.ui_copy ?? {}) });
  const [uiDirty, setUiDirty] = useState(false);

  const [pages, setPages] = useState<PageCopyRow[]>(initialPages);
  const [selSlug, setSelSlug] = useState(initialPages[0]?.page_slug ?? "experience");
  const currentPage = pages.find((p) => p.page_slug === selSlug) ?? pages[0] ?? null;
  const [pageDraft, setPageDraft] = useState<PageCopyRow | null>(currentPage ? { ...currentPage } : null);
  const [pageDirty, setPageDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useUnsavedGuard(siteDirty || pageDirty || uiDirty);

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveSiteSettingsAction(site);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) setSiteDirty(false);
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageDraft) return;
    setBusy(true);
    const res = await savePageCopyAction({
      id: pageDraft.id,
      seo_title: pageDraft.seo_title,
      seo_description: pageDraft.seo_description,
      eyebrow: pageDraft.eyebrow,
      title: pageDraft.title,
      lede: pageDraft.lede,
      closing_line: pageDraft.closing_line,
      extra: pageDraft.extra,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as PageCopyRow;
      setPages((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setPageDraft({ ...saved });
      setPageDirty(false);
    }
  };

  const handleSaveUiCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveUiCopyAction(site.id, uiCopy);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) setUiDirty(false);
  };

  const setExtra = (key: string, val: string) => {
    if (!pageDraft) return;
    setPageDraft({
      ...pageDraft,
      extra: { ...(pageDraft.extra ?? {}), [key]: val },
    });
    setPageDirty(true);
  };

  return (
    <>
      <div className="adm-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "identity"}
          className={`adm-tab ${tab === "identity" ? "is-active" : ""}`}
          onClick={() => setTab("identity")}
        >
          Global Identity, Assets & SEO
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "pages"}
          className={`adm-tab ${tab === "pages" ? "is-active" : ""}`}
          onClick={() => setTab("pages")}
        >
          Page Headers & Copy ({pages.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ui"}
          className={`adm-tab ${tab === "ui" ? "is-active" : ""}`}
          onClick={() => setTab("ui")}
        >
          All UI Labels & Micro-Copy
        </button>
      </div>

      {tab === "identity" && (
        <form className="adm-detail" onSubmit={handleSaveSite}>
          <div className="adm-detail__bar">
            <div>
              <p className="adm-eyebrow">Global configuration</p>
              <h2 style={{ fontSize: "1.2rem" }}>{site.name} · Site Identity{siteDirty ? " •" : ""}</h2>
            </div>
            <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
              {busy ? "Saving…" : "Save settings"}
            </button>
          </div>

          <div className="adm-form-grid">
            <label className="adm-field">
              <span className="adm-field__label">Display Name</span>
              <input required value={site.name} onChange={(e) => { setSite({ ...site, name: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Contact Email</span>
              <input required type="email" value={site.email} onChange={(e) => { setSite({ ...site, email: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Location</span>
              <input value={site.location} onChange={(e) => { setSite({ ...site, location: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Canonical URL</span>
              <input required value={site.url} onChange={(e) => { setSite({ ...site, url: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Site Tagline (shown in Hero & Footer)</span>
              <input value={site.tagline} onChange={(e) => { setSite({ ...site, tagline: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Global Meta Description (SEO / OpenGraph)</span>
              <textarea rows={2} value={site.description} onChange={(e) => { setSite({ ...site, description: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Default SEO Title</span>
              <input value={site.seo_title} onChange={(e) => { setSite({ ...site, seo_title: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Page Title Template</span>
              <input value={site.seo_title_template} onChange={(e) => { setSite({ ...site, seo_title_template: e.target.value }); setSiteDirty(true); }} />
            </label>

            <ImageField
              label="Portrait Photo (Homepage Hello & About)"
              value={site.portrait_url}
              category="site"
              onChange={(portrait_url) => { setSite({ ...site, portrait_url }); setSiteDirty(true); }}
            />

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Portrait Alt Text</span>
              <input value={site.portrait_alt} onChange={(e) => { setSite({ ...site, portrait_alt: e.target.value }); setSiteDirty(true); }} />
            </label>

            <ImageField
              label="Navigation Logo Mark (SVG/Image)"
              value={site.logo_url}
              category="site"
              onChange={(logo_url) => { setSite({ ...site, logo_url }); setSiteDirty(true); }}
            />

            <ImageField
              label="Fallback / Placeholder Image"
              value={site.placeholder_url}
              category="site"
              onChange={(placeholder_url) => { setSite({ ...site, placeholder_url }); setSiteDirty(true); }}
            />

            <ImageField
              label="Resume PDF File"
              value={site.resume_url ?? ""}
              category="document"
              onChange={(resume_url) => { setSite({ ...site, resume_url: resume_url || null }); setSiteDirty(true); }}
            />

            <label className="adm-field">
              <span className="adm-field__label">Closing CTA Eyebrow</span>
              <input value={site.closing_eyebrow} onChange={(e) => { setSite({ ...site, closing_eyebrow: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Footer Copyright Line</span>
              <input value={site.footer_copyright} onChange={(e) => { setSite({ ...site, footer_copyright: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Default Closing CTA Headline (*italic*)</span>
              <input value={site.closing_line} onChange={(e) => { setSite({ ...site, closing_line: e.target.value }); setSiteDirty(true); }} />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Default Closing CTA Ask Line</span>
              <input value={site.closing_ask} onChange={(e) => { setSite({ ...site, closing_ask: e.target.value }); setSiteDirty(true); }} />
            </label>
          </div>
        </form>
      )}

      {tab === "pages" && (
        <div className="adm-stack">
          <div className="adm-row" style={{ gap: "0.45rem" }}>
            {pages.map((p) => (
              <button
                key={p.page_slug}
                type="button"
                className={`adm-btn adm-btn--sm ${selSlug === p.page_slug ? "adm-btn--accent" : "adm-btn--ghost"}`}
                onClick={() => {
                  setSelSlug(p.page_slug);
                  setPageDraft({ ...p });
                  setPageDirty(false);
                }}
              >
                /{p.page_slug}
              </button>
            ))}
          </div>

          {pageDraft && (
            <form className="adm-detail" onSubmit={handleSavePage}>
              <div className="adm-detail__bar">
                <div>
                  <p className="adm-eyebrow">Route: /{pageDraft.page_slug}</p>
                  <h2 style={{ fontSize: "1.2rem" }}>
                    /{pageDraft.page_slug} Page Header & Copy{pageDirty ? " •" : ""}
                  </h2>
                </div>
                <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                  {busy ? "Saving…" : "Save page copy"}
                </button>
              </div>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span className="adm-field__label">SEO Title</span>
                  <input value={pageDraft.seo_title} onChange={(e) => { setPageDraft({ ...pageDraft, seo_title: e.target.value }); setPageDirty(true); }} />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Eyebrow</span>
                  <input value={pageDraft.eyebrow} onChange={(e) => { setPageDraft({ ...pageDraft, eyebrow: e.target.value }); setPageDirty(true); }} />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">SEO Meta Description</span>
                  <textarea rows={2} value={pageDraft.seo_description} onChange={(e) => { setPageDraft({ ...pageDraft, seo_description: e.target.value }); setPageDirty(true); }} />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Page Headline (use *words* for italic)</span>
                  <input value={pageDraft.title} onChange={(e) => { setPageDraft({ ...pageDraft, title: e.target.value }); setPageDirty(true); }} />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Lede / Intro Paragraph</span>
                  <textarea rows={3} value={pageDraft.lede} onChange={(e) => { setPageDraft({ ...pageDraft, lede: e.target.value }); setPageDirty(true); }} />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Footer Closing Override (blank = use Global Default)</span>
                  <input value={pageDraft.closing_line ?? ""} onChange={(e) => { setPageDraft({ ...pageDraft, closing_line: e.target.value }); setPageDirty(true); }} />
                </label>

                {Object.entries(pageDraft.extra ?? {}).map(([k, v]) =>
                  typeof v === "string" ? (
                    <label key={k} className="adm-field">
                      <span className="adm-field__label">Extra: {k}</span>
                      <input value={v} onChange={(e) => setExtra(k, e.target.value)} />
                    </label>
                  ) : null,
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {tab === "ui" && (
        <form className="adm-stack" style={{ gap: "1.25rem" }} onSubmit={handleSaveUiCopy}>
          <div className="adm-card" style={{ gap: "0.75rem" }}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">100% Text Control</p>
                <h2 style={{ fontSize: "1.2rem" }}>All UI Labels & Micro-Copy{uiDirty ? " •" : ""}</h2>
              </div>
              <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                {busy ? "Saving…" : "Save all UI labels"}
              </button>
            </div>
            <p className="adm-muted" style={{ fontSize: "0.9rem" }}>
              Every column header, status pill, button label, fallback notice, and field label across your portfolio can
              be customized here.
            </p>
          </div>

          {UI_COPY_GROUPS.map((grp) => (
            <section key={grp.title} className="adm-card" style={{ gap: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem" }}>{grp.title}</h3>
              <div className="adm-form-grid">
                {grp.fields.map((f) => (
                  <label key={f.key} className="adm-field">
                    <span className="adm-field__label">{f.label}</span>
                    <input
                      value={uiCopy[f.key] ?? ""}
                      onChange={(e) => {
                        setUiCopy({ ...uiCopy, [f.key]: e.target.value });
                        setUiDirty(true);
                      }}
                    />
                  </label>
                ))}
              </div>
            </section>
          ))}
        </form>
      )}

      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
