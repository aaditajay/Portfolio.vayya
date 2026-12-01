"use client";

import { useEffect, useMemo, useState } from "react";
import {
  deleteRowAction,
  duplicateRowAction,
  renameEventGroupAction,
  reorderRowsAction,
  saveEventAction,
  saveInitiativeAction,
} from "@/app/admin/actions-crud";
import { savePageCopyAction } from "@/app/admin/actions-global";
import type { PageCopyRow } from "./AboutEditor";
import {
  ConfirmModal,
  ImageField,
  PairListField,
  Toast,
  useUnsavedGuard,
  type ToastState,
} from "./EditorPrimitives";
import { MasterList } from "./MasterList";
import type { EventRow, InitiativeRow } from "./db-types";

type Tab = "events" | "groups" | "programmes" | "page";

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

function emptyInit(): Omit<InitiativeRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return { name: "", role: "", date_label: "", summary: "", is_visible: true, needs_review: false };
}

export default function EventsEditor({
  initialEvents,
  initialInitiatives = [],
  initialPageCopy = null,
}: {
  initialEvents: EventRow[];
  initialInitiatives?: InitiativeRow[];
  initialPageCopy?: PageCopyRow | null;
}) {
  const [tab, setTab] = useState<Tab>("events");
  const [events, setEvents] = useState<EventRow[]>(initialEvents);
  const [initiatives, setInitiatives] = useState<InitiativeRow[]>(initialInitiatives);
  const [pageCopy, setPageCopy] = useState<PageCopyRow | null>(initialPageCopy ? { ...initialPageCopy } : null);
  const [pageDirty, setPageDirty] = useState(false);

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [groupRenameInput, setGroupRenameInput] = useState("");
  const [groupEdits, setGroupEdits] = useState<Record<string, string>>({});

  const [selectedId, setSelectedId] = useState<string | null>(initialEvents[0]?.id ?? null);
  const [draft, setDraft] = useState(() => (initialEvents[0] ? { ...initialEvents[0] } : emptyEvent()));
  const [dirty, setDirty] = useState(false);

  const [initSearch, setInitSearch] = useState("");
  const [selInitId, setSelInitId] = useState<string | null>(initialInitiatives[0]?.id ?? null);
  const [initDraft, setInitDraft] = useState(() =>
    initialInitiatives[0] ? { ...initialInitiatives[0] } : emptyInit(),
  );
  const [initDirty, setInitDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{ table: "events" | "initiatives"; id: string; title: string } | null>(
    null,
  );

  useUnsavedGuard(dirty || initDirty || pageDirty);

  const groups = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of events) {
      if (e.group_label) map.set(e.group_label, (map.get(e.group_label) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [events]);

  useEffect(() => {
    setGroupRenameInput(groupFilter === "all" ? "" : groupFilter);
  }, [groupFilter]);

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

  const visInit = useMemo(() => {
    const q = initSearch.trim().toLowerCase();
    return initiatives.filter((i) => !q || `${i.name} ${i.role} ${i.summary}`.toLowerCase().includes(q));
  }, [initiatives, initSearch]);

  const selectEvent = (id: string) => {
    const found = events.find((e) => e.id === id);
    if (!found) return;
    setSelectedId(id);
    setDraft({ ...found, facts: found.facts ?? [] });
    setDirty(false);
  };

  const applyRenamedGroup = async (oldName: string, newName: string) => {
    const target = newName.trim();
    if (!target || target === oldName) return;
    setBusy(true);
    const res = await renameEventGroupAction(oldName, target);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      const updatedMap = new Map<string, EventRow>();
      if (Array.isArray(res.data)) {
        for (const r of res.data as EventRow[]) updatedMap.set(r.id, r);
      }
      setEvents((prev) =>
        prev.map((ev) =>
          updatedMap.get(ev.id) ?? (ev.group_label === oldName ? { ...ev, group_label: target } : ev),
        ),
      );
      setDraft((d) => (d.group_label === oldName ? { ...d, group_label: target } : d));
      if (groupFilter === oldName) setGroupFilter(target);
      setGroupEdits((prev) => {
        const next = { ...prev };
        delete next[oldName];
        return next;
      });
    }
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

  const handleSavePageCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageCopy) return;
    setBusy(true);
    const res = await savePageCopyAction({
      id: pageCopy.id,
      seo_title: pageCopy.seo_title,
      seo_description: pageCopy.seo_description,
      eyebrow: pageCopy.eyebrow,
      title: pageCopy.title,
      lede: pageCopy.lede,
      closing_line: pageCopy.closing_line,
      extra: pageCopy.extra,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      setPageCopy({ ...(res.data as PageCopyRow) });
      setPageDirty(false);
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

  const handleReorderInit = async (orderedIds: string[]) => {
    const map = new Map(initiatives.map((x) => [x.id, x]));
    const prev = initiatives;
    setInitiatives(orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i })));
    const res = await reorderRowsAction("initiatives", orderedIds);
    if (!res.ok) setInitiatives(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleDuplicate = async (table: "events" | "initiatives", id: string) => {
    setBusy(true);
    const res = await duplicateRowAction(table, id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      if (table === "events") {
        const inserted = res.data as EventRow;
        setEvents((prev) => [...prev, inserted]);
        setSelectedId(inserted.id);
        setDraft({ ...inserted });
        setDirty(false);
      } else {
        const inserted = res.data as InitiativeRow;
        setInitiatives((prev) => [...prev, inserted]);
        setSelInitId(inserted.id);
        setInitDraft({ ...inserted });
        setInitDirty(false);
      }
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction(confirmDel.table, confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      if (confirmDel.table === "events") {
        const next = events.filter((e) => e.id !== confirmDel.id);
        setEvents(next);
        if (next[0]) selectEvent(next[0].id);
        else {
          setSelectedId(null);
          setDraft(emptyEvent());
        }
      } else {
        const next = initiatives.filter((i) => i.id !== confirmDel.id);
        setInitiatives(next);
        setSelInitId(next[0]?.id ?? null);
        setInitDraft(next[0] ? { ...next[0] } : emptyInit());
        setInitDirty(false);
      }
    }
    setConfirmDel(null);
  };

  const pageExtraStr = (k: string) => (typeof pageCopy?.extra?.[k] === "string" ? (pageCopy.extra[k] as string) : "");

  return (
    <>
      <div className="adm-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "events"}
          className={`adm-tab ${tab === "events" ? "is-active" : ""}`}
          onClick={() => setTab("events")}
        >
          Events ({events.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "groups"}
          className={`adm-tab ${tab === "groups" ? "is-active" : ""}`}
          onClick={() => setTab("groups")}
        >
          Section Dividers / Groups ({groups.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "programmes"}
          className={`adm-tab ${tab === "programmes" ? "is-active" : ""}`}
          onClick={() => setTab("programmes")}
        >
          Campus Programmes ({initiatives.length})
        </button>
        {pageCopy && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "page"}
            className={`adm-tab ${tab === "page" ? "is-active" : ""}`}
            onClick={() => setTab("page")}
          >
            /events Page Headings
          </button>
        )}
      </div>

      {tab === "events" && (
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
                <div className="adm-stack" style={{ gap: "0.5rem" }}>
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
                        key={g.name}
                        type="button"
                        className={`adm-btn adm-btn--sm ${groupFilter === g.name ? "adm-btn--accent" : "adm-btn--ghost"}`}
                        onClick={() => setGroupFilter(g.name)}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                  {groupFilter !== "all" && (
                    <div className="adm-row" style={{ gap: "0.4rem", alignItems: "center" }}>
                      <input
                        aria-label="Rename selected group heading"
                        value={groupRenameInput}
                        onChange={(e) => setGroupRenameInput(e.target.value)}
                        style={{ flex: 1, minWidth: 0, fontSize: "0.84rem" }}
                        placeholder="Section heading name…"
                      />
                      <button
                        type="button"
                        className="adm-btn adm-btn--sm adm-btn--ghost"
                        disabled={busy || !groupRenameInput.trim() || groupRenameInput.trim() === groupFilter}
                        onClick={() => applyRenamedGroup(groupFilter, groupRenameInput)}
                      >
                        Rename group
                      </button>
                    </div>
                  )}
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
                      onClick={() => handleDuplicate("events", draft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() => setConfirmDel({ table: "events", id: draft.id!, title: draft.title })}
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
                <span className="adm-field__label">Section Divider / Group Heading</span>
                <input
                  value={draft.group_label ?? ""}
                  onChange={(e) => {
                    setDraft({ ...draft, group_label: e.target.value });
                    setDirty(true);
                  }}
                  placeholder="e.g. µLearn Foundation, The Purple Movement"
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Organisation (card eyebrow)</span>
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
      )}

      {tab === "groups" && (
        <section className="adm-detail">
          <div className="adm-detail__bar">
            <div>
              <p className="adm-eyebrow">Events Page Outline Headings</p>
              <h2 style={{ fontSize: "1.2rem" }}>Section Dividers / Organisation Groups</h2>
            </div>
          </div>
          <p className="adm-muted" style={{ fontSize: "0.9rem" }}>
            Each group heading appears as the large section divider on the public Events page and groups the events below
            it. Renaming a group here updates every event under that heading at once.
          </p>
          <div className="adm-pairs" style={{ marginTop: "0.75rem" }}>
            {groups.map((g) => {
              const val = groupEdits[g.name] ?? g.name;
              const changed = val.trim().length > 0 && val.trim() !== g.name;
              return (
                <div
                  key={g.name}
                  className="adm-pair"
                  style={{ gridTemplateColumns: "minmax(0, 1fr) auto auto", alignItems: "center" }}
                >
                  <input
                    aria-label={`Heading for ${g.name}`}
                    value={val}
                    onChange={(e) => setGroupEdits({ ...groupEdits, [g.name]: e.target.value })}
                  />
                  <span className="adm-muted" style={{ fontSize: "0.84rem", paddingInline: "0.5rem" }}>
                    {g.count} {g.count === 1 ? "event" : "events"}
                  </span>
                  <button
                    type="button"
                    className={`adm-btn adm-btn--sm ${changed ? "adm-btn--accent" : "adm-btn--ghost"}`}
                    disabled={busy || !changed}
                    onClick={() => applyRenamedGroup(g.name, val)}
                  >
                    Rename group
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === "programmes" && (
        <div className="adm-workspace">
          <MasterList
            title="Campus Programmes"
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
            onReorder={handleReorderInit}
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
                      onClick={() => setConfirmDel({ table: "initiatives", id: initDraft.id!, title: initDraft.name })}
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

      {tab === "page" && pageCopy && (
        <form className="adm-detail" onSubmit={handleSavePageCopy}>
          <div className="adm-detail__bar">
            <div>
              <p className="adm-eyebrow">Route: /events</p>
              <h2 style={{ fontSize: "1.2rem" }}>Events Page Headings & SEO{pageDirty ? " •" : ""}</h2>
            </div>
            <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
              {busy ? "Saving…" : "Save page copy"}
            </button>
          </div>

          <div className="adm-form-grid">
            <label className="adm-field">
              <span className="adm-field__label">Page Eyebrow</span>
              <input
                value={pageCopy.eyebrow}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, eyebrow: e.target.value });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">SEO Title</span>
              <input
                value={pageCopy.seo_title}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, seo_title: e.target.value });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Page Headline (*italic*)</span>
              <input
                value={pageCopy.title}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, title: e.target.value });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Intro Lede</span>
              <textarea
                rows={3}
                value={pageCopy.lede}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, lede: e.target.value });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">More Programmes Eyebrow</span>
              <input
                value={pageExtraStr("moreEyebrow")}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, extra: { ...pageCopy.extra, moreEyebrow: e.target.value } });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-field__label">More Programmes Heading (*italic*)</span>
              <input
                value={pageExtraStr("moreTitle")}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, extra: { ...pageCopy.extra, moreTitle: e.target.value } });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">Footer Closing Override (blank = site default)</span>
              <input
                value={pageCopy.closing_line ?? ""}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, closing_line: e.target.value });
                  setPageDirty(true);
                }}
              />
            </label>

            <label className="adm-field adm-span-2">
              <span className="adm-field__label">SEO Meta Description</span>
              <textarea
                rows={2}
                value={pageCopy.seo_description}
                onChange={(e) => {
                  setPageCopy({ ...pageCopy, seo_description: e.target.value });
                  setPageDirty(true);
                }}
              />
            </label>
          </div>
        </form>
      )}

      <ConfirmModal
        open={Boolean(confirmDel)}
        title={`Delete "${confirmDel?.title}"?`}
        body="This removes the item from Supabase drafts immediately."
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
