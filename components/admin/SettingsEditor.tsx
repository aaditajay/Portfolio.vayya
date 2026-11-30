"use client";

import { useState } from "react";
import { savePageCopyAction, saveSiteSettingsAction } from "@/app/admin/actions-global";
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
};

type Tab = "identity" | "pages";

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

  const [pages, setPages] = useState<PageCopyRow[]>(initialPages);
  const [selSlug, setSelSlug] = useState(initialPages[0]?.page_slug ?? "experience");
  const currentPage = pages.find((p) => p.page_slug === selSlug) ?? pages[0] ?? null;
  const [pageDraft, setPageDraft] = useState<PageCopyRow | null>(currentPage ? { ...currentPage } : null);
  const [pageDirty, setPageDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useUnsavedGuard(siteDirty || pageDirty);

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
      </div>

      {tab === "identity" ? (
        <form className="adm-detail" onSubmit={handleSaveSite}>
          <div className="adm-detail__bar">
            <div>
              <p className="adm-eyebrow">Global configuration</p>
              <h2 style={{ fontSize: "1.2rem" }}>{site.name} — Site Identity{siteDirty ? " •" : ""}</h2>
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
      ) : (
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
                  <textarea rows={2} value={pageDraft.lede} onChange={(e) => { setPageDraft({ ...pageDraft, lede: e.target.value }); setPageDirty(true); }} />
                </label>

                {pageDraft.page_slug !== "experience" && pageDraft.page_slug !== "contact" && (
                  <label className="adm-field adm-span-2">
                    <span className="adm-field__label">Closing Section Headline</span>
                    <input value={pageDraft.closing_line ?? ""} onChange={(e) => { setPageDraft({ ...pageDraft, closing_line: e.target.value }); setPageDirty(true); }} />
                  </label>
                )}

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

      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
