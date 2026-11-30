"use client";

import { useMemo, useState } from "react";
import {
  deleteRowAction,
  duplicateRowAction,
  reorderRowsAction,
  saveOrganisationAction,
  saveOutcomeAction,
  saveRoleAction,
} from "@/app/admin/actions-crud";
import { ConfirmModal, TagListField, Toast, arrayMove, useUnsavedGuard, type ToastState } from "./EditorPrimitives";
import { MasterList } from "./MasterList";
import type { OrganisationRow, OutcomeRow, RoleRow } from "./db-types";

type Tab = "orgs" | "outcomes";

function toSlug(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function emptyOrg(): Omit<OrganisationRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return {
    slug: "",
    ref: "REC-01",
    name: "",
    short: "",
    category: "Leadership & Product",
    since: "",
    until: "",
    status: "current",
    description: "",
    involvement: "",
    initiatives: [],
    annotation: "",
    is_visible: true,
    needs_review: false,
  };
}

function emptyRole(orgId: string): Omit<RoleRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return {
    organisation_id: orgId,
    title: "",
    unit: "",
    location: "",
    start_label: "",
    end_label: "",
    status: "current",
    note: "",
    points: [],
    is_visible: true,
    needs_review: false,
  };
}

function emptyOutcome(): Omit<OutcomeRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return { figure: "", label: "", context: "", is_visible: true };
}

export default function ExperienceEditor({
  initialOrgs,
  initialRoles,
  initialOutcomes,
}: {
  initialOrgs: OrganisationRow[];
  initialRoles: RoleRow[];
  initialOutcomes: OutcomeRow[];
}) {
  const [tab, setTab] = useState<Tab>("orgs");
  const [orgs, setOrgs] = useState<OrganisationRow[]>(initialOrgs);
  const [roles, setRoles] = useState<RoleRow[]>(initialRoles);
  const [outcomes, setOutcomes] = useState<OutcomeRow[]>(initialOutcomes);

  const [orgSearch, setOrgSearch] = useState("");
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(initialOrgs[0]?.id ?? null);
  const [orgDraft, setOrgDraft] = useState(() =>
    initialOrgs[0] ? { ...initialOrgs[0], initiatives: initialOrgs[0].initiatives ?? [] } : emptyOrg(),
  );
  const [orgDirty, setOrgDirty] = useState(false);

  const initialOrgRoles = useMemo(
    () => (initialOrgs[0] ? initialRoles.filter((r) => r.organisation_id === initialOrgs[0].id) : []),
    [initialOrgs, initialRoles],
  );
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(initialOrgRoles[0]?.id ?? null);
  const [roleDraft, setRoleDraft] = useState(() =>
    initialOrgRoles[0]
      ? { ...initialOrgRoles[0], points: initialOrgRoles[0].points ?? [] }
      : emptyRole(initialOrgs[0]?.id ?? ""),
  );
  const [roleDirty, setRoleDirty] = useState(false);

  const [outSearch, setOutSearch] = useState("");
  const [selectedOutId, setSelectedOutId] = useState<string | null>(initialOutcomes[0]?.id ?? null);
  const [outDraft, setOutDraft] = useState(() =>
    initialOutcomes[0] ? { ...initialOutcomes[0] } : emptyOutcome(),
  );
  const [outDirty, setOutDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{
    table: "organisations" | "roles" | "outcomes";
    id: string;
    label: string;
  } | null>(null);

  useUnsavedGuard(orgDirty || roleDirty || outDirty);

  const visibleOrgs = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    return orgs.filter((o) => !q || `${o.name} ${o.short} ${o.category} ${o.ref}`.toLowerCase().includes(q));
  }, [orgs, orgSearch]);

  const orgRoles = useMemo(
    () => (selectedOrgId ? roles.filter((r) => r.organisation_id === selectedOrgId) : []),
    [roles, selectedOrgId],
  );

  const visibleOutcomes = useMemo(() => {
    const q = outSearch.trim().toLowerCase();
    return outcomes.filter((o) => !q || `${o.figure} ${o.label} ${o.context}`.toLowerCase().includes(q));
  }, [outcomes, outSearch]);

  const selectOrg = (id: string) => {
    const found = orgs.find((o) => o.id === id);
    if (!found) return;
    setSelectedOrgId(id);
    setOrgDraft({ ...found, initiatives: found.initiatives ?? [] });
    setOrgDirty(false);
    const firstRole = roles.find((r) => r.organisation_id === id);
    setSelectedRoleId(firstRole?.id ?? null);
    setRoleDraft(firstRole ? { ...firstRole, points: firstRole.points ?? [] } : emptyRole(id));
    setRoleDirty(false);
  };

  const selectRole = (id: string) => {
    const found = roles.find((r) => r.id === id);
    if (!found) return;
    setSelectedRoleId(id);
    setRoleDraft({ ...found, points: found.points ?? [] });
    setRoleDirty(false);
  };

  const selectOutcome = (id: string) => {
    const found = outcomes.find((o) => o.id === id);
    if (!found) return;
    setSelectedOutId(id);
    setOutDraft({ ...found });
    setOutDirty(false);
  };

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveOrganisationAction({
      id: orgDraft.id,
      updated_at: orgDraft.updated_at,
      slug: orgDraft.slug || toSlug(orgDraft.name),
      ref: orgDraft.ref,
      name: orgDraft.name,
      short: orgDraft.short,
      category: orgDraft.category,
      since: orgDraft.since,
      until: orgDraft.until,
      status: orgDraft.status,
      description: orgDraft.description,
      involvement: orgDraft.involvement,
      initiatives: orgDraft.initiatives ?? [],
      annotation: orgDraft.annotation,
      is_visible: orgDraft.is_visible,
      needs_review: orgDraft.needs_review,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as OrganisationRow;
      setOrgs((prev) =>
        prev.some((o) => o.id === saved.id) ? prev.map((o) => (o.id === saved.id ? saved : o)) : [...prev, saved],
      );
      setSelectedOrgId(saved.id);
      setOrgDraft({ ...saved, initiatives: saved.initiatives ?? [] });
      setOrgDirty(false);
      if (!roleDraft.id) setRoleDraft(emptyRole(saved.id));
    }
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) return;
    setBusy(true);
    const res = await saveRoleAction({
      id: roleDraft.id,
      updated_at: roleDraft.updated_at,
      organisation_id: selectedOrgId,
      title: roleDraft.title,
      unit: roleDraft.unit,
      location: roleDraft.location,
      start_label: roleDraft.start_label,
      end_label: roleDraft.end_label,
      status: roleDraft.status,
      note: roleDraft.note,
      points: roleDraft.points ?? [],
      is_visible: roleDraft.is_visible,
      needs_review: roleDraft.needs_review,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as RoleRow;
      setRoles((prev) =>
        prev.some((r) => r.id === saved.id) ? prev.map((r) => (r.id === saved.id ? saved : r)) : [...prev, saved],
      );
      setSelectedRoleId(saved.id);
      setRoleDraft({ ...saved, points: saved.points ?? [] });
      setRoleDirty(false);
    }
  };

  const handleMoveRole = async (from: number, to: number) => {
    if (to < 0 || to >= orgRoles.length) return;
    const reorderedOrgRoles = arrayMove(orgRoles, from, to).map((r, i) => ({ ...r, sort_order: i }));
    const reorderedIds = reorderedOrgRoles.map((r) => r.id);
    const prevRoles = roles;
    setRoles((prev) => [
      ...prev.filter((r) => r.organisation_id !== selectedOrgId),
      ...reorderedOrgRoles,
    ]);
    const res = await reorderRowsAction("roles", reorderedIds);
    if (!res.ok) setRoles(prevRoles);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleSaveOutcome = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveOutcomeAction({
      id: outDraft.id,
      updated_at: outDraft.updated_at,
      figure: outDraft.figure,
      label: outDraft.label,
      context: outDraft.context,
      is_visible: outDraft.is_visible,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as OutcomeRow;
      setOutcomes((prev) =>
        prev.some((o) => o.id === saved.id) ? prev.map((o) => (o.id === saved.id ? saved : o)) : [...prev, saved],
      );
      setSelectedOutId(saved.id);
      setOutDraft({ ...saved });
      setOutDirty(false);
    }
  };

  const handleReorderOrgs = async (orderedIds: string[]) => {
    const map = new Map(orgs.map((o) => [o.id, o]));
    const prev = orgs;
    setOrgs(orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i })));
    const res = await reorderRowsAction("organisations", orderedIds);
    if (!res.ok) setOrgs(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleReorderOutcomes = async (orderedIds: string[]) => {
    const map = new Map(outcomes.map((o) => [o.id, o]));
    const prev = outcomes;
    setOutcomes(orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i })));
    const res = await reorderRowsAction("outcomes", orderedIds);
    if (!res.ok) setOutcomes(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleDuplicate = async (table: "organisations" | "roles" | "outcomes", id: string) => {
    setBusy(true);
    const res = await duplicateRowAction(table, id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (!res.ok || !res.data) return;
    if (table === "organisations") {
      const inserted = res.data as OrganisationRow;
      setOrgs((prev) => [...prev, inserted]);
      selectOrg(inserted.id);
    } else if (table === "roles") {
      const inserted = res.data as RoleRow;
      setRoles((prev) => [...prev, inserted]);
      selectRole(inserted.id);
    } else {
      const inserted = res.data as OutcomeRow;
      setOutcomes((prev) => [...prev, inserted]);
      selectOutcome(inserted.id);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction(confirmDel.table, confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      if (confirmDel.table === "organisations") {
        const next = orgs.filter((o) => o.id !== confirmDel.id);
        setOrgs(next);
        setRoles((prev) => prev.filter((r) => r.organisation_id !== confirmDel.id));
        if (next[0]) selectOrg(next[0].id);
        else {
          setSelectedOrgId(null);
          setOrgDraft(emptyOrg());
        }
      } else if (confirmDel.table === "roles") {
        const nextRoles = roles.filter((r) => r.id !== confirmDel.id);
        setRoles(nextRoles);
        const remainingForOrg = nextRoles.filter((r) => r.organisation_id === selectedOrgId);
        if (remainingForOrg[0]) {
          setSelectedRoleId(remainingForOrg[0].id);
          setRoleDraft({ ...remainingForOrg[0], points: remainingForOrg[0].points ?? [] });
        } else {
          setSelectedRoleId(null);
          setRoleDraft(emptyRole(selectedOrgId ?? ""));
        }
      } else {
        const next = outcomes.filter((o) => o.id !== confirmDel.id);
        setOutcomes(next);
        if (next[0]) selectOutcome(next[0].id);
        else {
          setSelectedOutId(null);
          setOutDraft(emptyOutcome());
        }
      }
    }
    setConfirmDel(null);
  };

  return (
    <>
      <div className="adm-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "orgs"}
          className={`adm-tab ${tab === "orgs" ? "is-active" : ""}`}
          onClick={() => setTab("orgs")}
        >
          Organisations & Roles ({orgs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "outcomes"}
          className={`adm-tab ${tab === "outcomes" ? "is-active" : ""}`}
          onClick={() => setTab("outcomes")}
        >
          Outcomes & Numbers ({outcomes.length})
        </button>
      </div>

      {tab === "orgs" ? (
        <div className="adm-workspace">
          <MasterList
            title="Organisations"
            count={orgs.length}
            selectedId={selectedOrgId}
            search={orgSearch}
            onSearchChange={setOrgSearch}
            searchPlaceholder="Search org, ref, category…"
            onSelect={selectOrg}
            onNew={() => {
              setSelectedOrgId(null);
              setOrgDraft(emptyOrg());
              setOrgDirty(true);
              setSelectedRoleId(null);
              setRoleDraft(emptyRole(""));
              setRoleDirty(false);
            }}
            newLabel="+ New org"
            onReorder={handleReorderOrgs}
            items={visibleOrgs.map((o) => ({
              id: o.id,
              title: o.name,
              subtitle: `${o.ref} · ${o.status}${!o.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <div className="adm-stack">
            <form className="adm-detail" onSubmit={handleSaveOrg}>
              <div className="adm-detail__bar">
                <div>
                  <p className="adm-eyebrow">{orgDraft.id ? "Editing organisation" : "New organisation draft"}</p>
                  <h2 style={{ fontSize: "1.2rem" }}>
                    {orgDraft.name || "Untitled organisation"}
                    {orgDirty ? " •" : ""}
                  </h2>
                </div>
                <div className="adm-row">
                  {orgDraft.id && (
                    <>
                      <button
                        type="button"
                        className="adm-btn adm-btn--ghost adm-btn--sm"
                        disabled={busy}
                        onClick={() => handleDuplicate("organisations", orgDraft.id!)}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger adm-btn--sm"
                        disabled={busy}
                        onClick={() =>
                          setConfirmDel({ table: "organisations", id: orgDraft.id!, label: orgDraft.name })
                        }
                      >
                        Delete
                      </button>
                    </>
                  )}
                  <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                    {busy ? "Saving…" : "Save organisation"}
                  </button>
                </div>
              </div>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span className="adm-field__label">Reference Code</span>
                  <input
                    value={orgDraft.ref}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, ref: e.target.value });
                      setOrgDirty(true);
                    }}
                    placeholder="REC-01"
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Status</span>
                  <select
                    value={orgDraft.status}
                    onChange={(e) => {
                      setOrgDraft({
                        ...orgDraft,
                        status: e.target.value === "archived" ? "archived" : "current",
                      });
                      setOrgDirty(true);
                    }}
                  >
                    <option value="current">Current</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Organisation Name</span>
                  <input
                    required
                    value={orgDraft.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setOrgDraft((d) => ({
                        ...d,
                        name,
                        slug: !d.id && (!d.slug || d.slug === toSlug(d.name)) ? toSlug(name) : d.slug,
                      }));
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Slug</span>
                  <input
                    required
                    value={orgDraft.slug}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, slug: e.target.value });
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Short Tagline</span>
                  <input
                    value={orgDraft.short}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, short: e.target.value });
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Category</span>
                  <input
                    value={orgDraft.category}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, category: e.target.value });
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Since</span>
                  <input
                    value={orgDraft.since ?? ""}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, since: e.target.value });
                      setOrgDirty(true);
                    }}
                    placeholder="2024"
                  />
                </label>

                <label className="adm-field">
                  <span className="adm-field__label">Until (optional)</span>
                  <input
                    value={orgDraft.until ?? ""}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, until: e.target.value });
                      setOrgDirty(true);
                    }}
                    placeholder="Present"
                  />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Annotation Badge (optional)</span>
                  <input
                    value={orgDraft.annotation ?? ""}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, annotation: e.target.value });
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Organisation Description</span>
                  <textarea
                    rows={3}
                    value={orgDraft.description}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, description: e.target.value });
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <label className="adm-field adm-span-2">
                  <span className="adm-field__label">Your Involvement Summary</span>
                  <textarea
                    rows={3}
                    value={orgDraft.involvement}
                    onChange={(e) => {
                      setOrgDraft({ ...orgDraft, involvement: e.target.value });
                      setOrgDirty(true);
                    }}
                  />
                </label>

                <div className="adm-span-2">
                  <TagListField
                    label="Key Initiatives"
                    values={orgDraft.initiatives ?? []}
                    onChange={(initiatives) => {
                      setOrgDraft({ ...orgDraft, initiatives });
                      setOrgDirty(true);
                    }}
                  />
                </div>

                <div className="adm-row adm-span-2">
                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={orgDraft.is_visible}
                      onChange={(e) => {
                        setOrgDraft({ ...orgDraft, is_visible: e.target.checked });
                        setOrgDirty(true);
                      }}
                    />
                    Visible on portfolio
                  </label>
                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={orgDraft.needs_review}
                      onChange={(e) => {
                        setOrgDraft({ ...orgDraft, needs_review: e.target.checked });
                        setOrgDirty(true);
                      }}
                    />
                    Flagged for review
                  </label>
                </div>
              </div>
            </form>

            {orgDraft.id && (
              <section className="adm-detail" aria-label="Roles under organisation">
                <div className="adm-detail__bar">
                  <div>
                    <p className="adm-eyebrow">Nested roles ({orgRoles.length})</p>
                    <h2 style={{ fontSize: "1.1rem" }}>Roles at {orgDraft.name}</h2>
                  </div>
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    onClick={() => {
                      setSelectedRoleId(null);
                      setRoleDraft(emptyRole(orgDraft.id!));
                      setRoleDirty(true);
                    }}
                  >
                    + Add role
                  </button>
                </div>

                {orgRoles.length > 0 && (
                  <ul className="adm-master__list" style={{ maxHeight: "220px", padding: 0 }}>
                    {orgRoles.map((r, idx) => (
                      <li
                        key={r.id}
                        className={`adm-item ${selectedRoleId === r.id ? "is-selected" : ""}`}
                        style={{ gridTemplateColumns: "minmax(0, 1fr) auto" }}
                      >
                        <button type="button" className="adm-item__main" onClick={() => selectRole(r.id)}>
                          <span className="adm-item__title">{r.title}</span>
                          <span className="adm-item__sub">
                            {r.start_label || "Undated"}
                            {r.end_label ? ` — ${r.end_label}` : ""} · {r.status}
                            {!r.is_visible ? " · Hidden" : ""}
                          </span>
                        </button>
                        <div className="adm-item__actions">
                          <button
                            type="button"
                            className="adm-icon-btn"
                            disabled={idx === 0}
                            aria-label={`Move ${r.title} up`}
                            onClick={() => handleMoveRole(idx, idx - 1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="adm-icon-btn"
                            disabled={idx === orgRoles.length - 1}
                            aria-label={`Move ${r.title} down`}
                            onClick={() => handleMoveRole(idx, idx + 1)}
                          >
                            ↓
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <form
                  onSubmit={handleSaveRole}
                  className="adm-stack"
                  style={{ borderTop: "1px solid var(--adm-rule)", paddingTop: "1rem" }}
                >
                  <div className="adm-row adm-row--between">
                    <span className="adm-eyebrow" style={{ margin: 0 }}>
                      {roleDraft.id ? `Editing role: ${roleDraft.title}${roleDirty ? " •" : ""}` : "New role draft"}
                    </span>
                    <div className="adm-row">
                      {roleDraft.id && (
                        <>
                          <button
                            type="button"
                            className="adm-btn adm-btn--ghost adm-btn--sm"
                            disabled={busy}
                            onClick={() => handleDuplicate("roles", roleDraft.id!)}
                          >
                            Duplicate role
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn--danger adm-btn--sm"
                            disabled={busy}
                            onClick={() =>
                              setConfirmDel({ table: "roles", id: roleDraft.id!, label: roleDraft.title })
                            }
                          >
                            Delete role
                          </button>
                        </>
                      )}
                      <button type="submit" className="adm-btn adm-btn--accent adm-btn--sm" disabled={busy}>
                        {busy ? "Saving…" : "Save role"}
                      </button>
                    </div>
                  </div>

                  <div className="adm-form-grid">
                    <label className="adm-field">
                      <span className="adm-field__label">Role Title</span>
                      <input
                        required
                        value={roleDraft.title}
                        onChange={(e) => {
                          setRoleDraft({ ...roleDraft, title: e.target.value });
                          setRoleDirty(true);
                        }}
                      />
                    </label>

                    <label className="adm-field">
                      <span className="adm-field__label">Role Status</span>
                      <select
                        value={roleDraft.status}
                        onChange={(e) => {
                          setRoleDraft({
                            ...roleDraft,
                            status: e.target.value === "archived" ? "archived" : "current",
                          });
                          setRoleDirty(true);
                        }}
                      >
                        <option value="current">Current</option>
                        <option value="archived">Archived</option>
                      </select>
                    </label>

                    <label className="adm-field">
                      <span className="adm-field__label">Unit / Chapter (optional)</span>
                      <input
                        value={roleDraft.unit ?? ""}
                        onChange={(e) => {
                          setRoleDraft({ ...roleDraft, unit: e.target.value });
                          setRoleDirty(true);
                        }}
                      />
                    </label>

                    <label className="adm-field">
                      <span className="adm-field__label">Location (optional)</span>
                      <input
                        value={roleDraft.location ?? ""}
                        onChange={(e) => {
                          setRoleDraft({ ...roleDraft, location: e.target.value });
                          setRoleDirty(true);
                        }}
                      />
                    </label>

                    <label className="adm-field">
                      <span className="adm-field__label">Start Date Label</span>
                      <input
                        value={roleDraft.start_label ?? ""}
                        onChange={(e) => {
                          setRoleDraft({ ...roleDraft, start_label: e.target.value });
                          setRoleDirty(true);
                        }}
                        placeholder="Aug 2025"
                      />
                    </label>

                    <label className="adm-field">
                      <span className="adm-field__label">End Date Label</span>
                      <input
                        value={roleDraft.end_label ?? ""}
                        onChange={(e) => {
                          setRoleDraft({ ...roleDraft, end_label: e.target.value });
                          setRoleDirty(true);
                        }}
                        placeholder="Present"
                      />
                    </label>

                    <label className="adm-field adm-span-2">
                      <span className="adm-field__label">Short Note (optional)</span>
                      <input
                        value={roleDraft.note ?? ""}
                        onChange={(e) => {
                          setRoleDraft({ ...roleDraft, note: e.target.value });
                          setRoleDirty(true);
                        }}
                      />
                    </label>

                    <div className="adm-span-2">
                      <TagListField
                        label="Responsibilities / Key Points"
                        values={roleDraft.points ?? []}
                        onChange={(points) => {
                          setRoleDraft({ ...roleDraft, points });
                          setRoleDirty(true);
                        }}
                        placeholder="Add responsibility bullet & press Enter"
                      />
                    </div>

                    <div className="adm-row adm-span-2">
                      <label className="adm-switch">
                        <input
                          type="checkbox"
                          checked={roleDraft.is_visible}
                          onChange={(e) => {
                            setRoleDraft({ ...roleDraft, is_visible: e.target.checked });
                            setRoleDirty(true);
                          }}
                        />
                        Visible on portfolio
                      </label>
                      <label className="adm-switch">
                        <input
                          type="checkbox"
                          checked={roleDraft.needs_review}
                          onChange={(e) => {
                            setRoleDraft({ ...roleDraft, needs_review: e.target.checked });
                            setRoleDirty(true);
                          }}
                        />
                        Flagged for review
                      </label>
                    </div>
                  </div>
                </form>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div className="adm-workspace">
          <MasterList
            title="Outcomes"
            count={outcomes.length}
            selectedId={selectedOutId}
            search={outSearch}
            onSearchChange={setOutSearch}
            searchPlaceholder="Filter metrics…"
            onSelect={selectOutcome}
            onNew={() => {
              setSelectedOutId(null);
              setOutDraft(emptyOutcome());
              setOutDirty(true);
            }}
            newLabel="+ New outcome"
            onReorder={handleReorderOutcomes}
            items={visibleOutcomes.map((o) => ({
              id: o.id,
              title: `${o.figure} — ${o.label}`,
              subtitle: `${o.context}${!o.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveOutcome}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{outDraft.id ? "Editing outcome" : "New outcome draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {outDraft.figure || "—"} {outDraft.label || "Untitled outcome"}
                  {outDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {outDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("outcomes", outDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({
                          table: "outcomes",
                          id: outDraft.id!,
                          label: `${outDraft.figure} ${outDraft.label}`,
                        })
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
              <label className="adm-field">
                <span className="adm-field__label">Figure / Stat</span>
                <input
                  required
                  value={outDraft.figure}
                  onChange={(e) => {
                    setOutDraft({ ...outDraft, figure: e.target.value });
                    setOutDirty(true);
                  }}
                  placeholder="40+"
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Metric Label</span>
                <input
                  required
                  value={outDraft.label}
                  onChange={(e) => {
                    setOutDraft({ ...outDraft, label: e.target.value });
                    setOutDirty(true);
                  }}
                  placeholder="events led"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Context</span>
                <input
                  value={outDraft.context}
                  onChange={(e) => {
                    setOutDraft({ ...outDraft, context: e.target.value });
                    setOutDirty(true);
                  }}
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={outDraft.is_visible}
                    onChange={(e) => {
                      setOutDraft({ ...outDraft, is_visible: e.target.checked });
                      setOutDirty(true);
                    }}
                  />
                  Visible on portfolio
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDel)}
        title={`Delete "${confirmDel?.label}"?`}
        body={
          confirmDel?.table === "organisations"
            ? "Deleting an organisation also deletes all nested roles linked to it in your drafts."
            : "This removes the entry from your Supabase drafts immediately."
        }
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
