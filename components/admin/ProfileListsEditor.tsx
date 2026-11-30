"use client";

import { useMemo, useState } from "react";
import {
  deleteRowAction,
  duplicateRowAction,
  reorderRowsAction,
  saveCertificationAction,
  saveEducationAction,
  saveSkillGroupAction,
} from "@/app/admin/actions-crud";
import { ConfirmModal, TagListField, Toast, useUnsavedGuard, type ToastState } from "./EditorPrimitives";
import { MasterList } from "./MasterList";
import type { CertificationRow, EducationRow, SkillGroupRow } from "./db-types";

type Tab = "education" | "skills" | "certs";

function emptyEdu(): Omit<EducationRow, "id" | "updated_at" | "sort_order"> & { id?: string; updated_at?: string } {
  return { institution: "", degree: "", detail: "", years: "", is_visible: true };
}

function emptySkill(): Omit<SkillGroupRow, "id" | "updated_at" | "sort_order"> & { id?: string; updated_at?: string } {
  return { group_name: "", items: [], is_visible: true };
}

function emptyCert(): Omit<CertificationRow, "id" | "updated_at" | "sort_order"> & { id?: string; updated_at?: string } {
  return { name: "", issuer: "", is_visible: true };
}

export default function ProfileListsEditor({
  initialEducation,
  initialSkills,
  initialCerts,
}: {
  initialEducation: EducationRow[];
  initialSkills: SkillGroupRow[];
  initialCerts: CertificationRow[];
}) {
  const [tab, setTab] = useState<Tab>("education");
  const [edu, setEdu] = useState<EducationRow[]>(initialEducation);
  const [skills, setSkills] = useState<SkillGroupRow[]>(initialSkills);
  const [certs, setCerts] = useState<CertificationRow[]>(initialCerts);

  const [eduSearch, setEduSearch] = useState("");
  const [selEduId, setSelEduId] = useState<string | null>(initialEducation[0]?.id ?? null);
  const [eduDraft, setEduDraft] = useState(() => (initialEducation[0] ? { ...initialEducation[0] } : emptyEdu()));
  const [eduDirty, setEduDirty] = useState(false);

  const [skillSearch, setSkillSearch] = useState("");
  const [selSkillId, setSelSkillId] = useState<string | null>(initialSkills[0]?.id ?? null);
  const [skillDraft, setSkillDraft] = useState(() =>
    initialSkills[0] ? { ...initialSkills[0], items: initialSkills[0].items ?? [] } : emptySkill(),
  );
  const [skillDirty, setSkillDirty] = useState(false);

  const [certSearch, setCertSearch] = useState("");
  const [selCertId, setSelCertId] = useState<string | null>(initialCerts[0]?.id ?? null);
  const [certDraft, setCertDraft] = useState(() => (initialCerts[0] ? { ...initialCerts[0] } : emptyCert()));
  const [certDirty, setCertDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{
    table: "education" | "skill_groups" | "certifications";
    id: string;
    label: string;
  } | null>(null);

  useUnsavedGuard(eduDirty || skillDirty || certDirty);

  const visEdu = useMemo(() => {
    const q = eduSearch.trim().toLowerCase();
    return edu.filter((e) => !q || `${e.institution} ${e.degree} ${e.years}`.toLowerCase().includes(q));
  }, [edu, eduSearch]);

  const visSkills = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    return skills.filter((s) => !q || `${s.group_name} ${(s.items ?? []).join(" ")}`.toLowerCase().includes(q));
  }, [skills, skillSearch]);

  const visCerts = useMemo(() => {
    const q = certSearch.trim().toLowerCase();
    return certs.filter((c) => !q || `${c.name} ${c.issuer}`.toLowerCase().includes(q));
  }, [certs, certSearch]);

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveEducationAction(eduDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as EducationRow;
      setEdu((prev) =>
        prev.some((x) => x.id === saved.id) ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved],
      );
      setSelEduId(saved.id);
      setEduDraft({ ...saved });
      setEduDirty(false);
    }
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveSkillGroupAction(skillDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as SkillGroupRow;
      setSkills((prev) =>
        prev.some((x) => x.id === saved.id) ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved],
      );
      setSelSkillId(saved.id);
      setSkillDraft({ ...saved, items: saved.items ?? [] });
      setSkillDirty(false);
    }
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveCertificationAction(certDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as CertificationRow;
      setCerts((prev) =>
        prev.some((x) => x.id === saved.id) ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved],
      );
      setSelCertId(saved.id);
      setCertDraft({ ...saved });
      setCertDirty(false);
    }
  };

  const reorderList = async <T extends { id: string; sort_order: number }>(
    table: "education" | "skill_groups" | "certifications",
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

  const handleDuplicate = async (table: "education" | "skill_groups" | "certifications", id: string) => {
    setBusy(true);
    const res = await duplicateRowAction(table, id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (!res.ok || !res.data) return;
    if (table === "education") {
      const s = res.data as EducationRow;
      setEdu((p) => [...p, s]);
      setSelEduId(s.id);
      setEduDraft({ ...s });
      setEduDirty(false);
    } else if (table === "skill_groups") {
      const s = res.data as SkillGroupRow;
      setSkills((p) => [...p, s]);
      setSelSkillId(s.id);
      setSkillDraft({ ...s, items: s.items ?? [] });
      setSkillDirty(false);
    } else {
      const s = res.data as CertificationRow;
      setCerts((p) => [...p, s]);
      setSelCertId(s.id);
      setCertDraft({ ...s });
      setCertDirty(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction(confirmDel.table, confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      if (confirmDel.table === "education") {
        const next = edu.filter((x) => x.id !== confirmDel.id);
        setEdu(next);
        setSelEduId(next[0]?.id ?? null);
        setEduDraft(next[0] ? { ...next[0] } : emptyEdu());
        setEduDirty(false);
      } else if (confirmDel.table === "skill_groups") {
        const next = skills.filter((x) => x.id !== confirmDel.id);
        setSkills(next);
        setSelSkillId(next[0]?.id ?? null);
        setSkillDraft(next[0] ? { ...next[0], items: next[0].items ?? [] } : emptySkill());
        setSkillDirty(false);
      } else {
        const next = certs.filter((x) => x.id !== confirmDel.id);
        setCerts(next);
        setSelCertId(next[0]?.id ?? null);
        setCertDraft(next[0] ? { ...next[0] } : emptyCert());
        setCertDirty(false);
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
          aria-selected={tab === "education"}
          className={`adm-tab ${tab === "education" ? "is-active" : ""}`}
          onClick={() => setTab("education")}
        >
          Education ({edu.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "skills"}
          className={`adm-tab ${tab === "skills" ? "is-active" : ""}`}
          onClick={() => setTab("skills")}
        >
          Skill Groups ({skills.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "certs"}
          className={`adm-tab ${tab === "certs" ? "is-active" : ""}`}
          onClick={() => setTab("certs")}
        >
          Certifications ({certs.length})
        </button>
      </div>

      {tab === "education" && (
        <div className="adm-workspace">
          <MasterList
            title="Education"
            count={edu.length}
            selectedId={selEduId}
            search={eduSearch}
            onSearchChange={setEduSearch}
            onSelect={(id) => {
              const found = edu.find((x) => x.id === id);
              if (found) {
                setSelEduId(id);
                setEduDraft({ ...found });
                setEduDirty(false);
              }
            }}
            onNew={() => {
              setSelEduId(null);
              setEduDraft(emptyEdu());
              setEduDirty(true);
            }}
            newLabel="+ Add school"
            onReorder={(ids) => reorderList("education", edu, setEdu, ids)}
            items={visEdu.map((e) => ({
              id: e.id,
              title: e.institution,
              subtitle: `${e.degree} · ${e.years}${!e.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveEdu}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{eduDraft.id ? "Editing credential" : "New education draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {eduDraft.institution || "Untitled institution"}
                  {eduDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {eduDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("education", eduDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({ table: "education", id: eduDraft.id!, label: eduDraft.institution })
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
                <span className="adm-field__label">Institution</span>
                <input
                  required
                  value={eduDraft.institution}
                  onChange={(e) => {
                    setEduDraft({ ...eduDraft, institution: e.target.value });
                    setEduDirty(true);
                  }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Degree / Programme</span>
                <input
                  required
                  value={eduDraft.degree}
                  onChange={(e) => {
                    setEduDraft({ ...eduDraft, degree: e.target.value });
                    setEduDirty(true);
                  }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Years</span>
                <input
                  value={eduDraft.years}
                  onChange={(e) => {
                    setEduDraft({ ...eduDraft, years: e.target.value });
                    setEduDirty(true);
                  }}
                  placeholder="2023 — 2027"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Detail / Grade / Location</span>
                <input
                  value={eduDraft.detail}
                  onChange={(e) => {
                    setEduDraft({ ...eduDraft, detail: e.target.value });
                    setEduDirty(true);
                  }}
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={eduDraft.is_visible}
                    onChange={(e) => {
                      setEduDraft({ ...eduDraft, is_visible: e.target.checked });
                      setEduDirty(true);
                    }}
                  />
                  Visible on About page
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      {tab === "skills" && (
        <div className="adm-workspace">
          <MasterList
            title="Skill Groups"
            count={skills.length}
            selectedId={selSkillId}
            search={skillSearch}
            onSearchChange={setSkillSearch}
            onSelect={(id) => {
              const found = skills.find((x) => x.id === id);
              if (found) {
                setSelSkillId(id);
                setSkillDraft({ ...found, items: found.items ?? [] });
                setSkillDirty(false);
              }
            }}
            onNew={() => {
              setSelSkillId(null);
              setSkillDraft(emptySkill());
              setSkillDirty(true);
            }}
            newLabel="+ Add group"
            onReorder={(ids) => reorderList("skill_groups", skills, setSkills, ids)}
            items={visSkills.map((s) => ({
              id: s.id,
              title: s.group_name,
              subtitle: `${s.items?.length ?? 0} skills${!s.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveSkill}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{skillDraft.id ? "Editing skill group" : "New skill group draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {skillDraft.group_name || "Untitled skill group"}
                  {skillDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {skillDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("skill_groups", skillDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({ table: "skill_groups", id: skillDraft.id!, label: skillDraft.group_name })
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
                <span className="adm-field__label">Group Name</span>
                <input
                  required
                  value={skillDraft.group_name}
                  onChange={(e) => {
                    setSkillDraft({ ...skillDraft, group_name: e.target.value });
                    setSkillDirty(true);
                  }}
                  placeholder="Product & Systems, Engineering, Design…"
                />
              </label>

              <div className="adm-span-2">
                <TagListField
                  label="Skills in Group"
                  values={skillDraft.items}
                  onChange={(items) => {
                    setSkillDraft({ ...skillDraft, items });
                    setSkillDirty(true);
                  }}
                />
              </div>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={skillDraft.is_visible}
                    onChange={(e) => {
                      setSkillDraft({ ...skillDraft, is_visible: e.target.checked });
                      setSkillDirty(true);
                    }}
                  />
                  Visible on About page
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      {tab === "certs" && (
        <div className="adm-workspace">
          <MasterList
            title="Certifications"
            count={certs.length}
            selectedId={selCertId}
            search={certSearch}
            onSearchChange={setCertSearch}
            onSelect={(id) => {
              const found = certs.find((x) => x.id === id);
              if (found) {
                setSelCertId(id);
                setCertDraft({ ...found });
                setCertDirty(false);
              }
            }}
            onNew={() => {
              setSelCertId(null);
              setCertDraft(emptyCert());
              setCertDirty(true);
            }}
            newLabel="+ Add cert"
            onReorder={(ids) => reorderList("certifications", certs, setCerts, ids)}
            items={visCerts.map((c) => ({
              id: c.id,
              title: c.name,
              subtitle: `${c.issuer}${!c.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveCert}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{certDraft.id ? "Editing certification" : "New certification draft"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>
                  {certDraft.name || "Untitled certification"}
                  {certDirty ? " •" : ""}
                </h2>
              </div>
              <div className="adm-row">
                {certDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("certifications", certDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() =>
                        setConfirmDel({ table: "certifications", id: certDraft.id!, label: certDraft.name })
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
                <span className="adm-field__label">Certification Name</span>
                <input
                  required
                  value={certDraft.name}
                  onChange={(e) => {
                    setCertDraft({ ...certDraft, name: e.target.value });
                    setCertDirty(true);
                  }}
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Issuing Organisation</span>
                <input
                  required
                  value={certDraft.issuer}
                  onChange={(e) => {
                    setCertDraft({ ...certDraft, issuer: e.target.value });
                    setCertDirty(true);
                  }}
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={certDraft.is_visible}
                    onChange={(e) => {
                      setCertDraft({ ...certDraft, is_visible: e.target.checked });
                      setCertDirty(true);
                    }}
                  />
                  Visible on About page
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
