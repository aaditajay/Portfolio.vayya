"use client";

import { useMemo, useState } from "react";
import {
  deleteRowAction,
  duplicateRowAction,
  reorderRowsAction,
  saveExperimentAction,
  saveProjectAction,
} from "@/app/admin/actions-crud";
import {
  ConfirmModal,
  ImageField,
  PairListField,
  TagListField,
  Toast,
  useUnsavedGuard,
  type ToastState,
} from "./EditorPrimitives";
import { MasterList } from "./MasterList";
import type { ExperimentRow, ProjectRow } from "./db-types";

type Tab = "projects" | "concepts";

function toSlug(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function emptyProject(count: number): Omit<ProjectRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return {
    slug: "",
    number: String(count + 1).padStart(2, "0"),
    name: "",
    kicker: "",
    category: "Product & Web",
    intro: "",
    problem: "",
    what: "",
    contribution: "",
    stack: [],
    highlights: [],
    image: "",
    github: "",
    live: "",
    pending: [],
    featured: false,
    is_visible: false,
    needs_review: false,
  };
}

function emptyConcept(): Omit<ExperimentRow, "id" | "updated_at" | "sort_order"> & {
  id?: string;
  updated_at?: string;
} {
  return {
    slug: "",
    name: "",
    image: "/images/projects/",
    note: "",
    stack: [],
    status: "Concept",
    is_visible: false,
    needs_review: false,
  };
}

export default function ProjectsEditor({
  initialProjects,
  initialConcepts,
}: {
  initialProjects: ProjectRow[];
  initialConcepts: ExperimentRow[];
}) {
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [concepts, setConcepts] = useState<ExperimentRow[]>(initialConcepts);

  const [projSearch, setProjSearch] = useState("");
  const [projFilter, setProjFilter] = useState<"all" | "featured" | "hidden">("all");
  const [selectedProjId, setSelectedProjId] = useState<string | null>(initialProjects[0]?.id ?? null);
  const [projDraft, setProjDraft] = useState(() =>
    initialProjects[0] ? { ...initialProjects[0] } : emptyProject(initialProjects.length),
  );
  const [projDirty, setProjDirty] = useState(false);

  const [concSearch, setConcSearch] = useState("");
  const [selectedConcId, setSelectedConcId] = useState<string | null>(initialConcepts[0]?.id ?? null);
  const [concDraft, setConcDraft] = useState(() =>
    initialConcepts[0] ? { ...initialConcepts[0] } : emptyConcept(),
  );
  const [concDirty, setConcDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{ table: "projects" | "experiments"; id: string; name: string } | null>(
    null,
  );

  useUnsavedGuard(projDirty || concDirty);

  const visibleProjects = useMemo(() => {
    const q = projSearch.trim().toLowerCase();
    return projects.filter((p) => {
      if (projFilter === "featured" && !p.featured) return false;
      if (projFilter === "hidden" && p.is_visible) return false;
      if (!q) return true;
      return `${p.name} ${p.category} ${p.kicker} ${p.slug}`.toLowerCase().includes(q);
    });
  }, [projects, projSearch, projFilter]);

  const visibleConcepts = useMemo(() => {
    const q = concSearch.trim().toLowerCase();
    return concepts.filter((c) => !q || `${c.name} ${c.status} ${c.note}`.toLowerCase().includes(q));
  }, [concepts, concSearch]);

  const selectProject = (id: string) => {
    const found = projects.find((p) => p.id === id);
    if (!found) return;
    setSelectedProjId(id);
    setProjDraft({ ...found, stack: found.stack ?? [], highlights: found.highlights ?? [], pending: found.pending ?? [] });
    setProjDirty(false);
  };

  const selectConcept = (id: string) => {
    const found = concepts.find((c) => c.id === id);
    if (!found) return;
    setSelectedConcId(id);
    setConcDraft({ ...found, stack: found.stack ?? [] });
    setConcDirty(false);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveProjectAction({
      id: projDraft.id,
      updated_at: projDraft.updated_at,
      slug: projDraft.slug || toSlug(projDraft.name),
      number: projDraft.number,
      name: projDraft.name,
      kicker: projDraft.kicker,
      category: projDraft.category,
      intro: projDraft.intro,
      problem: projDraft.problem,
      what: projDraft.what,
      contribution: projDraft.contribution,
      stack: projDraft.stack,
      highlights: projDraft.highlights,
      image: projDraft.image,
      github: projDraft.github,
      live: projDraft.live,
      pending: projDraft.pending,
      featured: projDraft.featured,
      is_visible: projDraft.is_visible,
      needs_review: projDraft.needs_review,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as ProjectRow;
      setProjects((prev) =>
        prev.some((p) => p.id === saved.id) ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved],
      );
      setSelectedProjId(saved.id);
      setProjDraft({ ...saved });
      setProjDirty(false);
    }
  };

  const handleSaveConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveExperimentAction({
      id: concDraft.id,
      updated_at: concDraft.updated_at,
      slug: concDraft.slug || toSlug(concDraft.name),
      name: concDraft.name,
      image: concDraft.image,
      note: concDraft.note,
      stack: concDraft.stack,
      status: concDraft.status,
      is_visible: concDraft.is_visible,
      needs_review: concDraft.needs_review,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as ExperimentRow;
      setConcepts((prev) =>
        prev.some((c) => c.id === saved.id) ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved],
      );
      setSelectedConcId(saved.id);
      setConcDraft({ ...saved });
      setConcDirty(false);
    }
  };

  const handleReorderProjects = async (orderedIds: string[]) => {
    const map = new Map(projects.map((p) => [p.id, p]));
    const reordered = orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i }));
    const prev = projects;
    setProjects(reordered);
    const res = await reorderRowsAction("projects", orderedIds);
    if (!res.ok) setProjects(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleReorderConcepts = async (orderedIds: string[]) => {
    const map = new Map(concepts.map((c) => [c.id, c]));
    const reordered = orderedIds.map((id, i) => ({ ...map.get(id)!, sort_order: i }));
    const prev = concepts;
    setConcepts(reordered);
    const res = await reorderRowsAction("experiments", orderedIds);
    if (!res.ok) setConcepts(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleDuplicate = async (table: "projects" | "experiments", id: string) => {
    setBusy(true);
    const res = await duplicateRowAction(table, id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (!res.ok || !res.data) return;
    if (table === "projects") {
      const inserted = res.data as ProjectRow;
      setProjects((prev) => [...prev, inserted]);
      setSelectedProjId(inserted.id);
      setProjDraft({ ...inserted });
      setProjDirty(false);
    } else {
      const inserted = res.data as ExperimentRow;
      setConcepts((prev) => [...prev, inserted]);
      setSelectedConcId(inserted.id);
      setConcDraft({ ...inserted });
      setConcDirty(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction(confirmDel.table, confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      if (confirmDel.table === "projects") {
        const next = projects.filter((p) => p.id !== confirmDel.id);
        setProjects(next);
        if (next[0]) selectProject(next[0].id);
        else {
          setSelectedProjId(null);
          setProjDraft(emptyProject(0));
        }
      } else {
        const next = concepts.filter((c) => c.id !== confirmDel.id);
        setConcepts(next);
        if (next[0]) selectConcept(next[0].id);
        else {
          setSelectedConcId(null);
          setConcDraft(emptyConcept());
        }
      }
    }
    setConfirmDel(null);
  };

  return (
    <>
      <div className="adm-tabs" role="tablist" aria-label="Portfolio item groups">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "projects"}
          className={`adm-tab ${tab === "projects" ? "is-active" : ""}`}
          onClick={() => setTab("projects")}
        >
          Projects ({projects.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "concepts"}
          className={`adm-tab ${tab === "concepts" ? "is-active" : ""}`}
          onClick={() => setTab("concepts")}
        >
          Concepts & Experiments ({concepts.length})
        </button>
      </div>

      {tab === "projects" ? (
        <div className="adm-workspace">
          <MasterList
            title="Projects"
            count={projects.length}
            selectedId={selectedProjId}
            search={projSearch}
            onSearchChange={setProjSearch}
            searchPlaceholder="Search name, category, slug…"
            onSelect={selectProject}
            onNew={() => {
              setSelectedProjId(null);
              setProjDraft(emptyProject(projects.length));
              setProjDirty(true);
            }}
            newLabel="+ New project"
            onReorder={handleReorderProjects}
            reorderDisabled={projFilter !== "all"}
            headerExtra={
              <div className="adm-row" style={{ gap: "0.35rem" }}>
                {(["all", "featured", "hidden"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`adm-btn adm-btn--sm ${projFilter === f ? "adm-btn--accent" : "adm-btn--ghost"}`}
                    onClick={() => setProjFilter(f)}
                  >
                    {f === "all" ? "All" : f === "featured" ? "Featured" : "Hidden"}
                  </button>
                ))}
              </div>
            }
            items={visibleProjects.map((p) => ({
              id: p.id,
              title: `${p.number} · ${p.name}`,
              subtitle: `${p.category}${!p.is_visible ? " · Hidden" : ""}${p.featured ? " · Featured" : ""}${p.needs_review ? " · Review" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveProject}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{projDraft.id ? "Editing project" : "New project draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {projDraft.name || "Untitled project"}
                  {projDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {projDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("projects", projDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({ table: "projects", id: projDraft.id!, name: projDraft.name })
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
                <span className="adm-field__label">Number</span>
                <input
                  value={projDraft.number}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, number: e.target.value });
                    setProjDirty(true);
                  }}
                  placeholder="01"
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Category</span>
                <input
                  value={projDraft.category}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, category: e.target.value });
                    setProjDirty(true);
                  }}
                  placeholder="Product, Mobile, AI…"
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Project Name</span>
                <input
                  required
                  value={projDraft.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setProjDraft((d) => ({
                      ...d,
                      name,
                      slug: !d.id && (!d.slug || d.slug === toSlug(d.name)) ? toSlug(name) : d.slug,
                    }));
                    setProjDirty(true);
                  }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">URL Slug</span>
                <input
                  required
                  value={projDraft.slug}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, slug: e.target.value });
                    setProjDirty(true);
                  }}
                  placeholder="my-project"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Kicker</span>
                <input
                  value={projDraft.kicker}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, kicker: e.target.value });
                    setProjDirty(true);
                  }}
                  placeholder="One-line subtitle under the project title"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Intro</span>
                <textarea
                  rows={2}
                  value={projDraft.intro}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, intro: e.target.value });
                    setProjDirty(true);
                  }}
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">The Problem</span>
                <textarea
                  rows={3}
                  value={projDraft.problem}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, problem: e.target.value });
                    setProjDirty(true);
                  }}
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">What Was Built</span>
                <textarea
                  rows={3}
                  value={projDraft.what}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, what: e.target.value });
                    setProjDirty(true);
                  }}
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Your Contribution (optional)</span>
                <textarea
                  rows={2}
                  value={projDraft.contribution ?? ""}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, contribution: e.target.value });
                    setProjDirty(true);
                  }}
                />
              </label>

              <div className="adm-span-2">
                <TagListField
                  label="Tech Stack"
                  values={projDraft.stack}
                  onChange={(stack) => {
                    setProjDraft({ ...projDraft, stack });
                    setProjDirty(true);
                  }}
                  placeholder="Add tech (e.g. Next.js, FastAPI) & press Enter"
                />
              </div>

              <div className="adm-span-2">
                <PairListField
                  label="Highlights / Metrics"
                  pairs={projDraft.highlights ?? []}
                  onChange={(highlights) => {
                    setProjDraft({ ...projDraft, highlights });
                    setProjDirty(true);
                  }}
                />
              </div>

              <div className="adm-span-2">
                <TagListField
                  label="Pending / Work-in-progress notes"
                  values={projDraft.pending ?? []}
                  onChange={(pending) => {
                    setProjDraft({ ...projDraft, pending });
                    setProjDirty(true);
                  }}
                  placeholder="Optional pending milestone…"
                />
              </div>

              <ImageField
                label="Cover Image"
                value={projDraft.image ?? ""}
                onChange={(image) => {
                  setProjDraft({ ...projDraft, image });
                  setProjDirty(true);
                }}
              />

              <label className="adm-field">
                <span className="adm-field__label">GitHub Link (optional)</span>
                <input
                  value={projDraft.github ?? ""}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, github: e.target.value });
                    setProjDirty(true);
                  }}
                  placeholder="https://github.com/..."
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Live Link (optional)</span>
                <input
                  value={projDraft.live ?? ""}
                  onChange={(e) => {
                    setProjDraft({ ...projDraft, live: e.target.value });
                    setProjDirty(true);
                  }}
                  placeholder="https://..."
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={projDraft.is_visible}
                    onChange={(e) => {
                      setProjDraft({ ...projDraft, is_visible: e.target.checked });
                      setProjDirty(true);
                    }}
                  />
                  Visible on portfolio
                </label>
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={projDraft.featured}
                    onChange={(e) => {
                      setProjDraft({ ...projDraft, featured: e.target.checked });
                      setProjDirty(true);
                    }}
                  />
                  Featured on homepage
                </label>
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={projDraft.needs_review}
                    onChange={(e) => {
                      setProjDraft({ ...projDraft, needs_review: e.target.checked });
                      setProjDirty(true);
                    }}
                  />
                  Flagged for review
                </label>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="adm-workspace">
          <MasterList
            title="Concepts"
            count={concepts.length}
            selectedId={selectedConcId}
            search={concSearch}
            onSearchChange={setConcSearch}
            searchPlaceholder="Search concept name or status…"
            onSelect={selectConcept}
            onNew={() => {
              setSelectedConcId(null);
              setConcDraft(emptyConcept());
              setConcDirty(true);
            }}
            newLabel="+ New concept"
            onReorder={handleReorderConcepts}
            items={visibleConcepts.map((c) => ({
              id: c.id,
              title: c.name,
              subtitle: `${c.status}${!c.is_visible ? " · Hidden" : ""}${c.needs_review ? " · Review" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveConcept}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{concDraft.id ? "Editing concept" : "New concept draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {concDraft.name || "Untitled concept"}
                  {concDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {concDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("experiments", concDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({ table: "experiments", id: concDraft.id!, name: concDraft.name })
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
                <span className="adm-field__label">Concept Name</span>
                <input
                  required
                  value={concDraft.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setConcDraft((d) => ({
                      ...d,
                      name,
                      slug: !d.id && (!d.slug || d.slug === toSlug(d.name)) ? toSlug(name) : d.slug,
                    }));
                    setConcDirty(true);
                  }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Slug</span>
                <input
                  required
                  value={concDraft.slug}
                  onChange={(e) => {
                    setConcDraft({ ...concDraft, slug: e.target.value });
                    setConcDirty(true);
                  }}
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Status Label</span>
                <input
                  value={concDraft.status}
                  onChange={(e) => {
                    setConcDraft({ ...concDraft, status: e.target.value });
                    setConcDirty(true);
                  }}
                  placeholder="Concept, Design Study, Hardware Prototype…"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Description / Note</span>
                <textarea
                  rows={3}
                  value={concDraft.note}
                  onChange={(e) => {
                    setConcDraft({ ...concDraft, note: e.target.value });
                    setConcDirty(true);
                  }}
                />
              </label>

              <div className="adm-span-2">
                <TagListField
                  label="Stack / Tags"
                  values={concDraft.stack}
                  onChange={(stack) => {
                    setConcDraft({ ...concDraft, stack });
                    setConcDirty(true);
                  }}
                />
              </div>

              <ImageField
                label="Concept Image"
                value={concDraft.image}
                onChange={(image) => {
                  setConcDraft({ ...concDraft, image });
                  setConcDirty(true);
                }}
              />

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={concDraft.is_visible}
                    onChange={(e) => {
                      setConcDraft({ ...concDraft, is_visible: e.target.checked });
                      setConcDirty(true);
                    }}
                  />
                  Visible on portfolio
                </label>
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={concDraft.needs_review}
                    onChange={(e) => {
                      setConcDraft({ ...concDraft, needs_review: e.target.checked });
                      setConcDirty(true);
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
        title={`Delete "${confirmDel?.name}"?`}
        body="This removes the item from your Supabase drafts immediately. Published releases stay intact until you publish a new release."
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
