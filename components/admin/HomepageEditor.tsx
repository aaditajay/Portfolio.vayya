"use client";

import { useState } from "react";
import { reorderRowsAction } from "@/app/admin/actions-crud";
import { saveHomeHeroAction, savePageSectionAction } from "@/app/admin/actions-global";
import { ImageField, TagListField, Toast, arrayMove, useUnsavedGuard, type ToastState } from "./EditorPrimitives";
import { MasterList } from "./MasterList";

export type HomeSectionRow = {
  id: string;
  page_slug: string;
  section_key: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_label: string | null;
  cta_href: string | null;
  item_limit: number | null;
  sort_order: number;
  is_visible: boolean;
};

export type HomeHeroSettings = {
  id: string;
  roles: string[];
  tagline: string;
  hero_image: string;
  hero_image_alt: string;
  hero_wordmark: string;
  resume_url: string | null;
  role_order: string[];
};

type Tab = "hero" | "sections";

export default function HomepageEditor({
  initialHero,
  initialSections,
}: {
  initialHero: HomeHeroSettings;
  initialSections: HomeSectionRow[];
}) {
  const [tab, setTab] = useState<Tab>("sections");
  const [hero, setHero] = useState(initialHero);
  const [heroDirty, setHeroDirty] = useState(false);

  const [sections, setSections] = useState(initialSections);
  const [search, setSearch] = useState("");
  const [selId, setSelId] = useState<string | null>(initialSections[0]?.id ?? null);
  const [secDraft, setSecDraft] = useState<HomeSectionRow | null>(initialSections[0] ?? null);
  const [secDirty, setSecDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useUnsavedGuard(heroDirty || secDirty);

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveHomeHeroAction({
      id: hero.id,
      roles: hero.roles,
      tagline: hero.tagline,
      hero_image: hero.hero_image,
      hero_image_alt: hero.hero_image_alt,
      hero_wordmark: hero.hero_wordmark,
      resume_url: hero.resume_url,
      role_order: hero.role_order,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) setHeroDirty(false);
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secDraft) return;
    setBusy(true);
    const res = await savePageSectionAction({
      id: secDraft.id,
      eyebrow: secDraft.eyebrow,
      title: secDraft.title,
      subtitle: secDraft.subtitle,
      cta_label: secDraft.cta_label,
      cta_href: secDraft.cta_href,
      item_limit: secDraft.item_limit,
      is_visible: secDraft.is_visible,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as HomeSectionRow;
      setSections((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      setSecDraft(saved);
      setSecDirty(false);
    }
  };

  const handleReorderSections = async (orderedIds: string[]) => {
    const map = new Map(sections.map((s) => [s.id, s]));
    const prev = sections;
    setSections(orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i })));
    const res = await reorderRowsAction("page_sections", orderedIds);
    if (!res.ok) setSections(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const filteredSections = sections.filter((s) => {
    const q = search.trim().toLowerCase();
    return !q || `${s.section_key} ${s.eyebrow} ${s.title}`.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="adm-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "sections"}
          className={`adm-tab ${tab === "sections" ? "is-active" : ""}`}
          onClick={() => setTab("sections")}
        >
          Sections, Order & Limits ({sections.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "hero"}
          className={`adm-tab ${tab === "hero" ? "is-active" : ""}`}
          onClick={() => setTab("hero")}
        >
          Hero, Wordmark & Role Order
        </button>
      </div>

      {tab === "sections" ? (
        <div className="adm-workspace">
          <MasterList
            title="Homepage Sections"
            count={sections.length}
            selectedId={selId}
            search={search}
            onSearchChange={setSearch}
            onSelect={(id) => {
              const found = sections.find((s) => s.id === id);
              if (found) {
                setSelId(id);
                setSecDraft({ ...found });
                setSecDirty(false);
              }
            }}
            onReorder={handleReorderSections}
            items={filteredSections.map((s) => ({
              id: s.id,
              title: `${s.eyebrow || s.section_key}`,
              subtitle: `${s.is_visible ? "Visible" : "Hidden"}${s.item_limit ? ` · Limit: ${s.item_limit}` : ""}`,
            }))}
          />

          {secDraft && (
            <form className="adm-detail" onSubmit={handleSaveSection}>
              <div className="adm-detail__bar">
                <div>
                  <p className="adm-eyebrow">Section key: {secDraft.section_key}</p>
                  <h2 style={{ fontSize: "1.2rem" }}>
                    {secDraft.eyebrow || secDraft.section_key}
                    {secDirty ? " •" : ""}
                  </h2>
                </div>
                <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                  {busy ? "Saving…" : "Save section"}
                </button>
              </div>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span className="adm-field__label">Eyebrow Label</span>
                  <input
                    value={secDraft.eyebrow}
                    onChange={(e) => {
                      setSecDraft({ ...secDraft, eyebrow: e.target.value });
                      setSecDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Item Limit (blank = show all)</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={secDraft.item_limit ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setSecDraft({ ...secDraft, item_limit: val });
                      setSecDirty(true);
                    }}
                    placeholder="All"
                  />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Headline (use *word* for italic emphasis)</span>
                  <input
                    value={secDraft.title}
                    onChange={(e) => {
                      setSecDraft({ ...secDraft, title: e.target.value });
                      setSecDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Subtitle / Body (used by Intro & Closing)</span>
                  <textarea
                    rows={2}
                    value={secDraft.subtitle}
                    onChange={(e) => {
                      setSecDraft({ ...secDraft, subtitle: e.target.value });
                      setSecDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">CTA Button / Link Text</span>
                  <input
                    value={secDraft.cta_label ?? ""}
                    onChange={(e) => {
                      setSecDraft({ ...secDraft, cta_label: e.target.value });
                      setSecDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">CTA Route / URL</span>
                  <input
                    value={secDraft.cta_href ?? ""}
                    onChange={(e) => {
                      setSecDraft({ ...secDraft, cta_href: e.target.value });
                      setSecDirty(true);
                    }}
                  />
                </label>

                <div className="adm-row adm-span-2">
                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={secDraft.is_visible}
                      onChange={(e) => {
                        setSecDraft({ ...secDraft, is_visible: e.target.checked });
                        setSecDirty(true);
                      }}
                    />
                    Show this section on homepage
                  </label>
                </div>
              </div>
            </form>
          )}
        </div>
      ) : (
        <form className="adm-detail" onSubmit={handleSaveHero}>
          <div className="adm-detail__bar">
            <div>
              <p className="adm-eyebrow">Hero & Curated Role Order</p>
              <h2 style={{ fontSize: "1.2rem" }}>Landing Screen{heroDirty ? " •" : ""}</h2>
            </div>
            <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
              {busy ? "Saving…" : "Save hero settings"}
            </button>
          </div>

          <div className="adm-form-grid">
            <label className="adm-field">
              <span className="adm-field__label">Display Wordmark</span>
              <input
                value={hero.hero_wordmark}
                onChange={(e) => {
                  setHero({ ...hero, hero_wordmark: e.target.value });
                  setHeroDirty(true);
                }}
                placeholder="AADIT."
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Tagline</span>
              <input
                value={hero.tagline}
                onChange={(e) => {
                  setHero({ ...hero, tagline: e.target.value });
                  setHeroDirty(true);
                }}
              />
            </label>

            <div className="adm-span-2">
              <TagListField
                label="Hero Floating Roles (3–4 short titles)"
                values={hero.roles}
                onChange={(roles) => {
                  setHero({ ...hero, roles });
                  setHeroDirty(true);
                }}
              />
            </div>

            <ImageField
              label="Hero Background Photo"
              value={hero.hero_image}
              category="site"
              onChange={(hero_image) => {
                setHero({ ...hero, hero_image });
                setHeroDirty(true);
              }}
            />

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Hero Photo Alt Text</span>
              <input
                value={hero.hero_image_alt}
                onChange={(e) => {
                  setHero({ ...hero, hero_image_alt: e.target.value });
                  setHeroDirty(true);
                }}
              />
            </label>

            <ImageField
              label="Hero Resume PDF Link"
              value={hero.resume_url ?? ""}
              category="document"
              placeholder="/Aadit Ajay Resume Pink.pdf"
              onChange={(resume_url) => {
                setHero({ ...hero, resume_url });
                setHeroDirty(true);
              }}
            />

            <div className="adm-field adm-span-2">
              <span className="adm-field__label">Homepage Experience Designation Display Order</span>
              <div className="adm-pairs">
                {hero.role_order.map((title, idx) => (
                  <div key={`${title}-${idx}`} className="adm-pair" style={{ gridTemplateColumns: "minmax(0, 1fr) auto" }}>
                    <input
                      value={title}
                      onChange={(e) => {
                        const next = hero.role_order.slice();
                        next[idx] = e.target.value;
                        setHero({ ...hero, role_order: next });
                        setHeroDirty(true);
                      }}
                    />
                    <div className="adm-row" style={{ gap: "0.25rem" }}>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        disabled={idx === 0}
                        onClick={() => {
                          setHero({ ...hero, role_order: arrayMove(hero.role_order, idx, idx - 1) });
                          setHeroDirty(true);
                        }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        disabled={idx === hero.role_order.length - 1}
                        onClick={() => {
                          setHero({ ...hero, role_order: arrayMove(hero.role_order, idx, idx + 1) });
                          setHeroDirty(true);
                        }}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        onClick={() => {
                          setHero({ ...hero, role_order: hero.role_order.filter((_, i) => i !== idx) });
                          setHeroDirty(true);
                        }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
                <div>
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    onClick={() => {
                      setHero({ ...hero, role_order: [...hero.role_order, "New Role Title"] });
                      setHeroDirty(true);
                    }}
                  >
                    + Add designation slot
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
