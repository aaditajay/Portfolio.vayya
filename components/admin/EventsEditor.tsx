"use client";

import { useMemo, useState } from "react";
import { deleteRowAction, duplicateRowAction, reorderRowsAction, saveEventAction } from "@/app/admin/actions-crud";
import {
  ConfirmModal,
  ImageField,
  PairListField,
  Toast,
  useUnsavedGuard,
  type ToastState,
} from "./EditorPrimitives";
import { MasterList } from "./MasterList";
import type { EventRow } from "./db-types";

function toSlug(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function emptyEvent(): Omit<EventRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return {
    slug: "",
    group_label: "",
    title: "",
    subtitle: "",
    date_label: "",
    location: "",
    organisation: "",
    role: "",
    about: "",
    contribution: "",
    facts: [],
    image: "",
    featured: false,
    is_visible: false,
    needs_review: false,
  };
}

export default function EventsEditor({ initialEvents }: { initialEvents: EventRow[] }) {
  const [events, setEvents] = useState<EventRow[]>(initialEvents);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(initialEvents[0]?.id ?? null);
  const [draft, setDraft] = useState(() => (initialEvents[0] ? { ...initialEvents[0] } : emptyEvent()));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{ id: string; title: string } | null>(null);

  useUnsavedGuard(dirty);

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const e of events) if (e.group_label) set.add(e.group_label);
    return Array.from(set);
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (groupFilter !== "all" && (e.group_label ?? "") !== groupFilter) return false;
      if (!q) return true;
      return `${e.title} ${e.subtitle ?? ""} ${e.organisation} ${e.role ?? ""} ${e.group_label ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [events, search, groupFilter]);

  const selectEvent = (id: string) => {
    const found = events.find((e) => e.id === id);
    if (!found) return;
    setSelectedId(id);
    setDraft({ ...found, facts: found.facts ?? [] });
    setDirty(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveEventAction({
      id: draft.id,
      updated_at: draft.updated_at,
      slug: draft.slug || toSlug(draft.title),
      group_label: draft.group_label,
      title: draft.title,
      subtitle: draft.subtitle,
      date_label: draft.date_label,
      location: draft.location,
      organisation: draft.organisation,
      role: draft.role,
      about: draft.about,
      contribution: draft.contribution,
      facts: draft.facts,
      image: draft.image,
      featured: draft.featured,
      is_visible: draft.is_visible,
      needs_review: draft.needs_review,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as EventRow;
      setEvents((prev) =>
        prev.some((ev) => ev.id === saved.id) ? prev.map((ev) => (ev.id === saved.id ? saved : ev)) : [...prev, saved],
      );
      setSelectedId(saved.id);
      setDraft({ ...saved });
      setDirty(false);
    }
  };

  const handleReorder = async (orderedIds: string[]) => {
    const map = new Map(events.map((ev) => [ev.id, ev]));
    const reordered = orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i }));
    const prev = events;
    setEvents(reordered);
    const res = await reorderRowsAction("events", orderedIds);
    if (!res.ok) setEvents(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleDuplicate = async (id: string) => {
    setBusy(true);
    const res = await duplicateRowAction("events", id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const inserted = res.data as EventRow;
      setEvents((prev) => [...prev, inserted]);
      setSelectedId(inserted.id);
      setDraft({ ...inserted });
      setDirty(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction("events", confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      const next = events.filter((e) => e.id !== confirmDel.id);
      setEvents(next);
      if (next[0]) selectEvent(next[0].id);
      else {
        setSelectedId(null);
        setDraft(emptyEvent());
      }
    }
    setConfirmDel(null);
  };

  return (
    <>
      <div className="adm-workspace">
        <MasterList
          title="Events"
          count={events.length}
          selectedId={selectedId}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search title, org, role…"
          onSelect={selectEvent}
          onNew={() => {
            setSelectedId(null);
            setDraft(emptyEvent());
            setDirty(true);
          }}
          newLabel="+ New event"
          onReorder={handleReorder}
          reorderDisabled={groupFilter !== "all"}
          headerExtra={
            groups.length > 0 ? (
              <div className="adm-row" style={{ gap: "0.35rem" }}>
                <button
                  type="button"
                  className={`adm-btn adm-btn--sm ${groupFilter === "all" ? "adm-btn--accent" : "adm-btn--ghost"}`}
                  onClick={() => setGroupFilter("all")}
                >
                  All
                </button>
                {groups.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`adm-btn adm-btn--sm ${groupFilter === g ? "adm-btn--accent" : "adm-btn--ghost"}`}
                    onClick={() => setGroupFilter(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
            ) : null
          }
          items={filtered.map((ev) => ({
            id: ev.id,
            title: ev.title,
            subtitle: `${ev.group_label || ev.organisation}${ev.date_label ? ` · ${ev.date_label}` : ""}${!ev.is_visible ? " · Hidden" : ""}${ev.featured ? " · Featured" : ""}`,
          }))}
        />

        <form className="adm-detail" onSubmit={handleSave}>
          <div className="adm-detail__bar">
            <div>
              <p className="adm-eyebrow">{draft.id ? "Editing event" : "New event draft"}</p>
              <h2 style={{ fontSize: "1.2rem" }}>
                {draft.title || "Untitled event"}
                {dirty ? " •" : ""}
              </h2>
            </div>
            <div className="adm-row">
              {draft.id && (
                <>
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    disabled={busy}
                    onClick={() => handleDuplicate(draft.id!)}
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger adm-btn--sm"
                    disabled={busy}
                    onClick={() => setConfirmDel({ id: draft.id!, title: draft.title })}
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
              <span className="adm-field__label">Event Title</span>
              <input
                required
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((d) => ({
                    ...d,
                    title,
                    slug: !d.id && (!d.slug || d.slug === toSlug(d.title)) ? toSlug(title) : d.slug,
                  }));
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">URL Slug</span>
              <input
                required
                value={draft.slug}
                onChange={(e) => {
                  setDraft({ ...draft, slug: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Subtitle (optional)</span>
              <input
                value={draft.subtitle ?? ""}
                onChange={(e) => {
                  setDraft({ ...draft, subtitle: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Group Label</span>
              <input
                value={draft.group_label ?? ""}
                onChange={(e) => {
                  setDraft({ ...draft, group_label: e.target.value });
                  setDirty(true);
                }}
                placeholder="Flagship, Hackathons, Conferences…"
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Organisation</span>
              <input
                required
                value={draft.organisation}
                onChange={(e) => {
                  setDraft({ ...draft, organisation: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Your Role (optional)</span>
              <input
                value={draft.role ?? ""}
                onChange={(e) => {
                  setDraft({ ...draft, role: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Date Label (optional)</span>
              <input
                value={draft.date_label ?? ""}
                onChange={(e) => {
                  setDraft({ ...draft, date_label: e.target.value });
                  setDirty(true);
                }}
                placeholder="Oct 2025"
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">Location (optional)</span>
              <input
                value={draft.location ?? ""}
                onChange={(e) => {
                  setDraft({ ...draft, location: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">About the Event</span>
              <textarea
                rows={3}
                value={draft.about}
                onChange={(e) => {
                  setDraft({ ...draft, about: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Your Contribution (optional)</span>
              <textarea
                rows={3}
                value={draft.contribution ?? ""}
                onChange={(e) => {
                  setDraft({ ...draft, contribution: e.target.value });
                  setDirty(true);
                }}
              />
            </label>

            <div className="adm-span-2">
              <PairListField
                label="Key Facts / Metrics"
                pairs={draft.facts ?? []}
                onChange={(facts) => {
                  setDraft({ ...draft, facts });
                  setDirty(true);
                }}
                figPlaceholder="Figure (e.g. 500+)"
                labelPlaceholder="Label (e.g. delegates)"
              />
            </div>

            <ImageField
              label="Cover Photo"
              value={draft.image ?? ""}
              onChange={(image) => {
                setDraft({ ...draft, image });
                setDirty(true);
              }}
              placeholder="/images/events/example.webp"
            />

            <div className="adm-row adm-span-2">
              <label className="adm-switch">
                <input
                  type="checkbox"
                  checked={draft.is_visible}
                  onChange={(e) => {
                    setDraft({ ...draft, is_visible: e.target.checked });
                    setDirty(true);
                  }}
                />
                Visible on portfolio
              </label>
              <label className="adm-switch">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => {
                    setDraft({ ...draft, featured: e.target.checked });
                    setDirty(true);
                  }}
                />
                Featured on homepage
              </label>
              <label className="adm-switch">
                <input
                  type="checkbox"
                  checked={draft.needs_review}
                  onChange={(e) => {
                    setDraft({ ...draft, needs_review: e.target.checked });
                    setDirty(true);
                  }}
                />
                Flagged for review
              </label>
            </div>
          </div>
        </form>
      </div>

      <ConfirmModal
        open={Boolean(confirmDel)}
        title={`Delete "${confirmDel?.title}"?`}
        body="This removes the event from Supabase drafts immediately."
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
