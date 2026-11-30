"use client";

import { useState } from "react";
import { savePageCopyAction } from "@/app/admin/actions-global";
import { TagListField, Toast, arrayMove, useUnsavedGuard, type ToastState } from "./EditorPrimitives";

export type PageCopyRow = {
  id: string;
  page_slug: string;
  seo_title: string;
  seo_description: string;
  eyebrow: string;
  title: string;
  lede: string;
  closing_line: string | null;
  extra: Record<string, unknown>;
};

type Step = { title: string; detail: string };

export default function AboutEditor({ initial }: { initial: PageCopyRow }) {
  const ex = (initial.extra ?? {}) as Record<string, unknown>;
  const str = (k: string, fb = "") => (typeof ex[k] === "string" ? (ex[k] as string) : fb);

  const [seoTitle, setSeoTitle] = useState(initial.seo_title);
  const [seoDesc, setSeoDesc] = useState(initial.seo_description);
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [title, setTitle] = useState(initial.title);
  const [lede, setLede] = useState(initial.lede);
  const [closingLine, setClosingLine] = useState(initial.closing_line ?? "");

  const [openingEyebrow, setOpeningEyebrow] = useState(str("openingEyebrow"));
  const [openingTitle, setOpeningTitle] = useState(str("openingTitle"));
  const [openingParagraphs, setOpeningParagraphs] = useState<string[]>(
    Array.isArray(ex.openingParagraphs) ? (ex.openingParagraphs as string[]) : [],
  );
  const [openingPullQuote, setOpeningPullQuote] = useState(str("openingPullQuote"));

  const [beliefsEyebrow, setBeliefsEyebrow] = useState(str("beliefsEyebrow"));
  const [beliefs, setBeliefs] = useState<string[]>(Array.isArray(ex.beliefs) ? (ex.beliefs as string[]) : []);

  const [approachEyebrow, setApproachEyebrow] = useState(str("approachEyebrow"));
  const [approachTitle, setApproachTitle] = useState(str("approachTitle"));
  const [approach, setApproach] = useState<Step[]>(Array.isArray(ex.approach) ? (ex.approach as Step[]) : []);

  const [beyondEyebrow, setBeyondEyebrow] = useState(str("beyondEyebrow"));
  const [beyondTitle, setBeyondTitle] = useState(str("beyondTitle"));
  const [interests, setInterests] = useState<string[]>(Array.isArray(ex.interests) ? (ex.interests as string[]) : []);
  const [eduEyebrow, setEduEyebrow] = useState(str("eduEyebrow"));
  const [eduLinkLabel, setEduLinkLabel] = useState(str("eduLinkLabel"));

  const [toolkitEyebrow, setToolkitEyebrow] = useState(str("toolkitEyebrow"));
  const [toolkitTitle, setToolkitTitle] = useState(str("toolkitTitle"));
  const [certsLabel, setCertsLabel] = useState(str("certsLabel"));

  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useUnsavedGuard(dirty);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await savePageCopyAction({
      id: initial.id,
      seo_title: seoTitle,
      seo_description: seoDesc,
      eyebrow,
      title,
      lede,
      closing_line: closingLine || null,
      extra: {
        openingEyebrow,
        openingTitle,
        openingParagraphs: openingParagraphs.filter((x) => x.trim().length > 0),
        openingPullQuote,
        beliefsEyebrow,
        beliefs: beliefs.filter((x) => x.trim().length > 0),
        approachEyebrow,
        approachTitle,
        approach: approach.filter((s) => s.title.trim() || s.detail.trim()),
        beyondEyebrow,
        beyondTitle,
        interests,
        eduEyebrow,
        eduLinkLabel,
        toolkitEyebrow,
        toolkitTitle,
        certsLabel,
      },
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) setDirty(false);
  };

  return (
    <form className="adm-stack" style={{ gap: "1.25rem" }} onSubmit={handleSave}>
      <div className="adm-card" style={{ gap: "1rem" }}>
        <div className="adm-detail__bar">
          <div>
            <p className="adm-eyebrow">Hero Statement & Page SEO</p>
            <h2 style={{ fontSize: "1.2rem" }}>About Page Header{dirty ? " •" : ""}</h2>
          </div>
          <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
            {busy ? "Saving…" : "Save About page"}
          </button>
        </div>

        <div className="adm-form-grid">
          <label className="adm-field">
            <span className="adm-field__label">Eyebrow</span>
            <input value={eyebrow} onChange={(e) => { setEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">Muted Lead Phrase</span>
            <input value={title} onChange={(e) => { setTitle(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field adm-span-2">
            <span className="adm-field__label">Statement Body</span>
            <textarea rows={2} value={lede} onChange={(e) => { setLede(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">SEO Title</span>
            <input value={seoTitle} onChange={(e) => { setSeoTitle(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">SEO Description</span>
            <input value={seoDesc} onChange={(e) => { setSeoDesc(e.target.value); setDirty(true); }} />
          </label>
        </div>
      </div>

      <section className="adm-card" style={{ gap: "1rem" }}>
        <h2>01 — Opening Essay</h2>
        <div className="adm-form-grid">
          <label className="adm-field">
            <span className="adm-field__label">Eyebrow</span>
            <input value={openingEyebrow} onChange={(e) => { setOpeningEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">Pull Quote</span>
            <input value={openingPullQuote} onChange={(e) => { setOpeningPullQuote(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field adm-span-2">
            <span className="adm-field__label">Opening Headline (use *words* for italic)</span>
            <input value={openingTitle} onChange={(e) => { setOpeningTitle(e.target.value); setDirty(true); }} />
          </label>
          <div className="adm-field adm-span-2">
            <div className="adm-row adm-row--between">
              <span className="adm-field__label">Paragraphs</span>
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-btn--sm"
                onClick={() => {
                  setOpeningParagraphs([...openingParagraphs, ""]);
                  setDirty(true);
                }}
              >
                + Add paragraph
              </button>
            </div>
            <div className="adm-stack" style={{ gap: "0.6rem" }}>
              {openingParagraphs.map((p, idx) => (
                <div key={idx} className="adm-row" style={{ alignItems: "flex-start" }}>
                  <textarea
                    rows={2}
                    style={{ flex: 1 }}
                    value={p}
                    onChange={(e) => {
                      const next = openingParagraphs.slice();
                      next[idx] = e.target.value;
                      setOpeningParagraphs(next);
                      setDirty(true);
                    }}
                  />
                  <button
                    type="button"
                    className="adm-icon-btn"
                    onClick={() => {
                      setOpeningParagraphs(openingParagraphs.filter((_, i) => i !== idx));
                      setDirty(true);
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="adm-card" style={{ gap: "1rem" }}>
        <h2>02 — Beliefs & 03 — Six Steps</h2>
        <div className="adm-form-grid">
          <label className="adm-field">
            <span className="adm-field__label">Beliefs Eyebrow</span>
            <input value={beliefsEyebrow} onChange={(e) => { setBeliefsEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <div className="adm-span-2">
            <TagListField
              label="Belief Statements (displayed numbered 01..0N)"
              values={beliefs}
              onChange={(next) => { setBeliefs(next); setDirty(true); }}
            />
          </div>

          <label className="adm-field">
            <span className="adm-field__label">Approach Eyebrow</span>
            <input value={approachEyebrow} onChange={(e) => { setApproachEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">Approach Headline</span>
            <input value={approachTitle} onChange={(e) => { setApproachTitle(e.target.value); setDirty(true); }} />
          </label>

          <div className="adm-field adm-span-2">
            <div className="adm-row adm-row--between">
              <span className="adm-field__label">Work Process Steps</span>
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-btn--sm"
                onClick={() => {
                  setApproach([...approach, { title: "", detail: "" }]);
                  setDirty(true);
                }}
              >
                + Add step
              </button>
            </div>
            <div className="adm-pairs">
              {approach.map((step, idx) => (
                <div key={idx} className="adm-pair" style={{ gridTemplateColumns: "210px minmax(0, 1fr) auto" }}>
                  <input
                    value={step.title}
                    placeholder="Step title"
                    onChange={(e) => {
                      const next = approach.slice();
                      next[idx] = { ...step, title: e.target.value };
                      setApproach(next);
                      setDirty(true);
                    }}
                  />
                  <input
                    value={step.detail}
                    placeholder="Step description"
                    onChange={(e) => {
                      const next = approach.slice();
                      next[idx] = { ...step, detail: e.target.value };
                      setApproach(next);
                      setDirty(true);
                    }}
                  />
                  <div className="adm-row" style={{ gap: "0.2rem" }}>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      disabled={idx === 0}
                      onClick={() => { setApproach(arrayMove(approach, idx, idx - 1)); setDirty(true); }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      disabled={idx === approach.length - 1}
                      onClick={() => { setApproach(arrayMove(approach, idx, idx + 1)); setDirty(true); }}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      onClick={() => { setApproach(approach.filter((_, i) => i !== idx)); setDirty(true); }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="adm-card" style={{ gap: "1rem" }}>
        <h2>04 — Interests, 05 — Toolkit Labels & Closing CTA</h2>
        <div className="adm-form-grid">
          <label className="adm-field">
            <span className="adm-field__label">Beyond Work Eyebrow</span>
            <input value={beyondEyebrow} onChange={(e) => { setBeyondEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">Beyond Work Title</span>
            <input value={beyondTitle} onChange={(e) => { setBeyondTitle(e.target.value); setDirty(true); }} />
          </label>

          <div className="adm-span-2">
            <TagListField
              label="Curiosity / Interests List"
              values={interests}
              onChange={(next) => { setInterests(next); setDirty(true); }}
            />
          </div>

          <label className="adm-field">
            <span className="adm-field__label">Education Label</span>
            <input value={eduEyebrow} onChange={(e) => { setEduEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">Experience Dossier CTA Label</span>
            <input value={eduLinkLabel} onChange={(e) => { setEduLinkLabel(e.target.value); setDirty(true); }} />
          </label>

          <label className="adm-field">
            <span className="adm-field__label">Toolkit Eyebrow</span>
            <input value={toolkitEyebrow} onChange={(e) => { setToolkitEyebrow(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">Toolkit Headline</span>
            <input value={toolkitTitle} onChange={(e) => { setToolkitTitle(e.target.value); setDirty(true); }} />
          </label>

          <label className="adm-field">
            <span className="adm-field__label">Certifications Section Label</span>
            <input value={certsLabel} onChange={(e) => { setCertsLabel(e.target.value); setDirty(true); }} />
          </label>
          <label className="adm-field">
            <span className="adm-field__label">About Page Closing Line</span>
            <input value={closingLine} onChange={(e) => { setClosingLine(e.target.value); setDirty(true); }} />
          </label>
        </div>
      </section>

      <Toast state={toast} onDismiss={() => setToast(null)} />
    </form>
  );
}
