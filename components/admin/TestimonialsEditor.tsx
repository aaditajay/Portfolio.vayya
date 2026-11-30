"use client";

import { useMemo, useState } from "react";
import {
  deleteRowAction,
  duplicateRowAction,
  reorderRowsAction,
  saveInitiativeAction,
  saveTestimonialAction,
  saveTestimonialSlotAction,
} from "@/app/admin/actions-crud";
import { ConfirmModal, ImageField, Toast, useUnsavedGuard, type ToastState } from "./EditorPrimitives";
import { MasterList } from "./MasterList";
import type { InitiativeRow, TestimonialRow, TestimonialSlotRow } from "./db-types";

type Tab = "testimonials" | "slots" | "initiatives";

function emptyTestimonial(): Omit<TestimonialRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return {
    quote: "",
    name: "",
    designation: "",
    organisation: "",
    context: "",
    photo: "",
    is_visible: false,
    needs_review: true,
  };
}

function emptySlot(): Omit<TestimonialSlotRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return { label: "", is_visible: true };
}

function emptyInit(): Omit<InitiativeRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return { name: "", role: "", date_label: "", summary: "", is_visible: true, needs_review: false };
}

export default function TestimonialsEditor({
  initialTestimonials,
  initialSlots,
  initialInitiatives,
}: {
  initialTestimonials: TestimonialRow[];
  initialSlots: TestimonialSlotRow[];
  initialInitiatives: InitiativeRow[];
}) {
  const [tab, setTab] = useState<Tab>("testimonials");
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>(initialTestimonials);
  const [slots, setSlots] = useState<TestimonialSlotRow[]>(initialSlots);
  const [initiatives, setInitiatives] = useState<InitiativeRow[]>(initialInitiatives);

  const [tSearch, setTSearch] = useState("");
  const [selTId, setSelTId] = useState<string | null>(initialTestimonials[0]?.id ?? null);
  const [tDraft, setTDraft] = useState(() =>
    initialTestimonials[0] ? { ...initialTestimonials[0] } : emptyTestimonial(),
  );
  const [tDirty, setTDirty] = useState(false);

  const [slotSearch, setSlotSearch] = useState("");
  const [selSlotId, setSelSlotId] = useState<string | null>(initialSlots[0]?.id ?? null);
  const [slotDraft, setSlotDraft] = useState(() => (initialSlots[0] ? { ...initialSlots[0] } : emptySlot()));
  const [slotDirty, setSlotDirty] = useState(false);

  const [initSearch, setInitSearch] = useState("");
  const [selInitId, setSelInitId] = useState<string | null>(initialInitiatives[0]?.id ?? null);
  const [initDraft, setInitDraft] = useState(() =>
    initialInitiatives[0] ? { ...initialInitiatives[0] } : emptyInit(),
  );
  const [initDirty, setInitDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{
    table: "testimonials" | "testimonial_slots" | "initiatives";
    id: string;
    label: string;
  } | null>(null);

  useUnsavedGuard(tDirty || slotDirty || initDirty);

  const visT = useMemo(() => {
    const q = tSearch.trim().toLowerCase();
    return testimonials.filter(
      (t) => !q || `${t.name} ${t.organisation} ${t.designation} ${t.quote}`.toLowerCase().includes(q),
    );
  }, [testimonials, tSearch]);

  const visSlots = useMemo(() => {
    const q = slotSearch.trim().toLowerCase();
    return slots.filter((s) => !q || s.label.toLowerCase().includes(q));
  }, [slots, slotSearch]);

  const visInit = useMemo(() => {
    const q = initSearch.trim().toLowerCase();
    return initiatives.filter((i) => !q || `${i.name} ${i.role} ${i.summary}`.toLowerCase().includes(q));
  }, [initiatives, initSearch]);

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveTestimonialAction(tDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as TestimonialRow;
      setTestimonials((p) =>
        p.some((x) => x.id === saved.id) ? p.map((x) => (x.id === saved.id ? saved : x)) : [...p, saved],
      );
      setSelTId(saved.id);
      setTDraft({ ...saved });
      setTDirty(false);
    }
  };

  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveTestimonialSlotAction(slotDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as TestimonialSlotRow;
      setSlots((p) =>
        p.some((x) => x.id === saved.id) ? p.map((x) => (x.id === saved.id ? saved : x)) : [...p, saved],
      );
      setSelSlotId(saved.id);
      setSlotDraft({ ...saved });
      setSlotDirty(false);
    }
  };

  const handleSaveInitiative = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveInitiativeAction(initDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as InitiativeRow;
      setInitiatives((p) =>
        p.some((x) => x.id === saved.id) ? p.map((x) => (x.id === saved.id ? saved : x)) : [...p, saved],
      );
      setSelInitId(saved.id);
      setInitDraft({ ...saved });
      setInitDirty(false);
    }
  };

  const reorder = async <T extends { id: string; sort_order: number }>(
    table: "testimonials" | "testimonial_slots" | "initiatives",
    list: T[],
    setList: (next: T[]) => void,
    orderedIds: string[],
  ) => {
    const map = new Map(list.map((x) => [x.id, x]));
    const prev = list;
    setList(orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i })));
    const res = await reorderRowsAction(table, orderedIds);
    if (!res.ok) setList(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleDuplicate = async (table: "testimonials" | "testimonial_slots" | "initiatives", id: string) => {
    setBusy(true);
    const res = await duplicateRowAction(table, id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (!res.ok || !res.data) return;
    if (table === "testimonials") {
      const s = res.data as TestimonialRow;
      setTestimonials((p) => [...p, s]);
      setSelTId(s.id);
      setTDraft({ ...s });
      setTDirty(false);
    } else if (table === "testimonial_slots") {
      const s = res.data as TestimonialSlotRow;
      setSlots((p) => [...p, s]);
      setSelSlotId(s.id);
      setSlotDraft({ ...s });
      setSlotDirty(false);
    } else {
      const s = res.data as InitiativeRow;
      setInitiatives((p) => [...p, s]);
      setSelInitId(s.id);
      setInitDraft({ ...s });
      setInitDirty(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction(confirmDel.table, confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      if (confirmDel.table === "testimonials") {
        const next = testimonials.filter((x) => x.id !== confirmDel.id);
        setTestimonials(next);
        setSelTId(next[0]?.id ?? null);
        setTDraft(next[0] ? { ...next[0] } : emptyTestimonial());
        setTDirty(false);
      } else if (confirmDel.table === "testimonial_slots") {
        const next = slots.filter((x) => x.id !== confirmDel.id);
        setSlots(next);
        setSelSlotId(next[0]?.id ?? null);
        setSlotDraft(next[0] ? { ...next[0] } : emptySlot());
        setSlotDirty(false);
      } else {
        const next = initiatives.filter((x) => x.id !== confirmDel.id);
        setInitiatives(next);
        setSelInitId(next[0]?.id ?? null);
        setInitDraft(next[0] ? { ...next[0] } : emptyInit());
        setInitDirty(false);
      }
    }
    setConfirmDel(null);
  };

  const hiddenReviewsCount = testimonials.filter((t) => !t.is_visible || t.needs_review).length;

  return (
    <>
      <div className="adm-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "testimonials"}
          className={`adm-tab ${tab === "testimonials" ? "is-active" : ""}`}
          onClick={() => setTab("testimonials")}
        >
          Testimonials ({testimonials.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "slots"}
          className={`adm-tab ${tab === "slots" ? "is-active" : ""}`}
          onClick={() => setTab("slots")}
        >
          Upcoming Slots ({slots.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "initiatives"}
          className={`adm-tab ${tab === "initiatives" ? "is-active" : ""}`}
          onClick={() => setTab("initiatives")}
        >
          Campus Programmes ({initiatives.length})
        </button>
      </div>

      {tab === "testimonials" && (
        <div className="adm-stack">
          {hiddenReviewsCount > 0 && (
            <div className="adm-card" style={{ padding: "0.85rem 1.1rem", borderColor: "rgba(224,154,108,0.35)" }}>
              <p className="adm-muted" style={{ fontSize: "0.86rem" }}>
                <strong>{hiddenReviewsCount} testimonial draft(s)</strong> are currently marked hidden or flagged for
                review so placeholder quotes stay off your live portfolio until you toggle{" "}
                <em>Visible on portfolio</em>.
              </p>
            </div>
          )}

          <div className="adm-workspace">
            <MasterList
              title="Testimonials"
              count={testimonials.length}
              selectedId={selTId}
              search={tSearch}
              onSearchChange={setTSearch}
              onSelect={(id) => {
                const found = testimonials.find((x) => x.id === id);
                if (found) {
                  setSelTId(id);
                  setTDraft({ ...found });
                  setTDirty(false);
                }
              }}
              onNew={() => {
                setSelTId(null);
                setTDraft(emptyTestimonial());
                setTDirty(true);
              }}
              newLabel="+ Add quote"
              onReorder={(ids) => reorder("testimonials", testimonials, setTestimonials, ids)}
              items={visT.map((t) => ({
                id: t.id,
                title: t.name,
                subtitle: `${t.organisation || t.designation}${!t.is_visible ? " · Hidden" : ""}${t.needs_review ? " · Needs review" : ""}`,
              }))}
            />

            <form className="adm-detail" onSubmit={handleSaveTestimonial}>
              <div className="adm-detail__bar">
                <div>
                  <p className="adm-eyebrow">{tDraft.id ? "Editing testimonial" : "New testimonial draft"}</p>
                  <h2 style={{ fontSize: "1.2rem" }}>
                    {tDraft.name || "Untitled author"}
                    {tDirty ? " •" : ""}
                  </h2>
                </div>
                <div className="adm-row">
                  {tDraft.id && (
                    <>
                      <button
                        type="button"
                        className="adm-btn adm-btn--ghost adm-btn--sm"
                        disabled={busy}
                        onClick={() => handleDuplicate("testimonials", tDraft.id!)}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger adm-btn--sm"
                        disabled={busy}
                        onClick={() => setConfirmDel({ table: "testimonials", id: tDraft.id!, label: tDraft.name })}
                      >
                        Delete
                      </button>
                    </>
                  )}
                  <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                    {busy ? "Saving…" : "Save draft"}
                  </button>
                </div>
              </div>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span className="adm-field__label">Author Name</span>
                  <input
                    required
                    value={tDraft.name}
                    onChange={(e) => {
                      setTDraft({ ...tDraft, name: e.target.value });
                      setTDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Designation</span>
                  <input
                    value={tDraft.designation}
                    onChange={(e) => {
                      setTDraft({ ...tDraft, designation: e.target.value });
                      setTDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Organisation</span>
                  <input
                    value={tDraft.organisation}
                    onChange={(e) => {
                      setTDraft({ ...tDraft, organisation: e.target.value });
                      setTDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Context</span>
                  <input
                    value={tDraft.context}
                    onChange={(e) => {
                      setTDraft({ ...tDraft, context: e.target.value });
                      setTDirty(true);
                    }}
                    placeholder="Worked together on…"
                  />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Quote</span>
                  <textarea
                    required
                    rows={4}
                    value={tDraft.quote}
                    onChange={(e) => {
                      setTDraft({ ...tDraft, quote: e.target.value });
                      setTDirty(true);
                    }}
                  />
                </label>

                <ImageField
                  label="Author Photo (optional)"
                  value={tDraft.photo ?? ""}
                  onChange={(photo) => {
                    setTDraft({ ...tDraft, photo });
                    setTDirty(true);
                  }}
                  placeholder="/images/testimonials/example.webp"
                />

                <div className="adm-row adm-span-2">
                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={tDraft.is_visible}
                      onChange={(e) => {
                        setTDraft({ ...tDraft, is_visible: e.target.checked });
                        setTDirty(true);
                      }}
                    />
                    Visible on portfolio
                  </label>
                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={tDraft.needs_review}
                      onChange={(e) => {
                        setTDraft({ ...tDraft, needs_review: e.target.checked });
                        setTDirty(true);
                      }}
                    />
                    Needs review / placeholder
                  </label>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === "slots" && (
        <div className="adm-workspace">
          <MasterList
            title="Upcoming Slots"
            count={slots.length}
            selectedId={selSlotId}
            search={slotSearch}
            onSearchChange={setSlotSearch}
            onSelect={(id) => {
              const found = slots.find((x) => x.id === id);
              if (found) {
                setSelSlotId(id);
                setSlotDraft({ ...found });
                setSlotDirty(false);
              }
            }}
            onNew={() => {
              setSelSlotId(null);
              setSlotDraft(emptySlot());
              setSlotDirty(true);
            }}
            newLabel="+ Add slot"
            onReorder={(ids) => reorder("testimonial_slots", slots, setSlots, ids)}
            items={visSlots.map((s) => ({
              id: s.id,
              title: s.label,
              subtitle: s.is_visible ? "Visible" : "Hidden",
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveSlot}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{slotDraft.id ? "Editing slot" : "New slot draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {slotDraft.label || "Untitled slot"}
                  {slotDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {slotDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("testimonial_slots", slotDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({ table: "testimonial_slots", id: slotDraft.id!, label: slotDraft.label })
                      }
                    >
                      Delete
                    </button>
                  </>
                )}
                <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                  {busy ? "Saving…" : "Save draft"}
                </button>
              </div>
            </div>

            <div className="adm-form-grid">
              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Slot Label</span>
                <input
                  required
                  value={slotDraft.label}
                  onChange={(e) => {
                    setSlotDraft({ ...slotDraft, label: e.target.value });
                    setSlotDirty(true);
                  }}
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={slotDraft.is_visible}
                    onChange={(e) => {
                      setSlotDraft({ ...slotDraft, is_visible: e.target.checked });
                      setSlotDirty(true);
                    }}
                  />
                  Visible when testimonials are empty
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      {tab === "initiatives" && (
        <div className="adm-workspace">
          <MasterList
            title="Programmes"
            count={initiatives.length}
            selectedId={selInitId}
            search={initSearch}
            onSearchChange={setInitSearch}
            onSelect={(id) => {
              const found = initiatives.find((x) => x.id === id);
              if (found) {
                setSelInitId(id);
                setInitDraft({ ...found });
                setInitDirty(false);
              }
            }}
            onNew={() => {
              setSelInitId(null);
              setInitDraft(emptyInit());
              setInitDirty(true);
            }}
            newLabel="+ Add programme"
            onReorder={(ids) => reorder("initiatives", initiatives, setInitiatives, ids)}
            items={visInit.map((i) => ({
              id: i.id,
              title: i.name,
              subtitle: `${i.role} · ${i.date_label}${!i.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveInitiative}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{initDraft.id ? "Editing programme" : "New programme draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {initDraft.name || "Untitled programme"}
                  {initDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {initDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("initiatives", initDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() => setConfirmDel({ table: "initiatives", id: initDraft.id!, label: initDraft.name })}
                    >
                      Delete
                    </button>
                  </>
                )}
                <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                  {busy ? "Saving…" : "Save draft"}
                </button>
              </div>
            </div>

            <div className="adm-form-grid">
              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Programme Name</span>
                <input
                  required
                  value={initDraft.name}
                  onChange={(e) => {
                    setInitDraft({ ...initDraft, name: e.target.value });
                    setInitDirty(true);
                  }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Role</span>
                <input
                  value={initDraft.role}
                  onChange={(e) => {
                    setInitDraft({ ...initDraft, role: e.target.value });
                    setInitDirty(true);
                  }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Date Label</span>
                <input
                  value={initDraft.date_label}
                  onChange={(e) => {
                    setInitDraft({ ...initDraft, date_label: e.target.value });
                    setInitDirty(true);
                  }}
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Summary</span>
                <textarea
                  rows={3}
                  value={initDraft.summary}
                  onChange={(e) => {
                    setInitDraft({ ...initDraft, summary: e.target.value });
                    setInitDirty(true);
                  }}
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={initDraft.is_visible}
                    onChange={(e) => {
                      setInitDraft({ ...initDraft, is_visible: e.target.checked });
                      setInitDirty(true);
                    }}
                  />
                  Visible on Events page
                </label>
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={initDraft.needs_review}
                    onChange={(e) => {
                      setInitDraft({ ...initDraft, needs_review: e.target.checked });
                      setInitDirty(true);
                    }}
                  />
                  Flagged for review
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDel)}
        title={`Delete "${confirmDel?.label}"?`}
        body="This removes the item from your Supabase drafts immediately."
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
