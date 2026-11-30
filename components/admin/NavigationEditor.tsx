"use client";

import { useMemo, useState } from "react";
import { deleteRowAction, duplicateRowAction, reorderRowsAction } from "@/app/admin/actions-crud";
import { saveNavItemAction, saveSocialLinkAction } from "@/app/admin/actions-global";
import { ConfirmModal, Toast, useUnsavedGuard, type ToastState } from "./EditorPrimitives";
import { MasterList } from "./MasterList";

export type NavItemRow = {
  id: string;
  href: string;
  label: string;
  sort_order: number;
  is_visible: boolean;
};

export type SocialLinkRow = {
  id: string;
  label: string;
  href: string;
  handle: string;
  sort_order: number;
  is_visible: boolean;
};

type Tab = "nav" | "socials";

export default function NavigationEditor({
  initialNav,
  initialSocials,
}: {
  initialNav: NavItemRow[];
  initialSocials: SocialLinkRow[];
}) {
  const [tab, setTab] = useState<Tab>("nav");
  const [navItems, setNavItems] = useState(initialNav);
  const [socials, setSocials] = useState(initialSocials);

  const [navSearch, setNavSearch] = useState("");
  const [selNavId, setSelNavId] = useState<string | null>(initialNav[0]?.id ?? null);
  const [navDraft, setNavDraft] = useState<{ id?: string; label: string; href: string; is_visible: boolean }>(() =>
    initialNav[0] ? { ...initialNav[0] } : { label: "", href: "/", is_visible: true },
  );
  const [navDirty, setNavDirty] = useState(false);

  const [socSearch, setSocSearch] = useState("");
  const [selSocId, setSelSocId] = useState<string | null>(initialSocials[0]?.id ?? null);
  const [socDraft, setSocDraft] = useState<{
    id?: string;
    label: string;
    href: string;
    handle: string;
    is_visible: boolean;
  }>(() => (initialSocials[0] ? { ...initialSocials[0] } : { label: "", href: "https://", handle: "", is_visible: true }));
  const [socDirty, setSocDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<{
    table: "nav_items" | "social_links";
    id: string;
    label: string;
  } | null>(null);

  useUnsavedGuard(navDirty || socDirty);

  const visNav = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    return navItems.filter((n) => !q || `${n.label} ${n.href}`.toLowerCase().includes(q));
  }, [navItems, navSearch]);

  const visSoc = useMemo(() => {
    const q = socSearch.trim().toLowerCase();
    return socials.filter((s) => !q || `${s.label} ${s.handle} ${s.href}`.toLowerCase().includes(q));
  }, [socials, socSearch]);

  const handleSaveNav = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveNavItemAction(navDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as NavItemRow;
      setNavItems((p) => (p.some((x) => x.id === saved.id) ? p.map((x) => (x.id === saved.id ? saved : x)) : [...p, saved]));
      setSelNavId(saved.id);
      setNavDraft({ ...saved });
      setNavDirty(false);
    }
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await saveSocialLinkAction(socDraft);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok && res.data) {
      const saved = res.data as SocialLinkRow;
      setSocials((p) => (p.some((x) => x.id === saved.id) ? p.map((x) => (x.id === saved.id ? saved : x)) : [...p, saved]));
      setSelSocId(saved.id);
      setSocDraft({ ...saved });
      setSocDirty(false);
    }
  };

  const reorder = async <T extends { id: string; sort_order: number }>(
    table: "nav_items" | "social_links",
    list: T[],
    setList: (n: T[]) => void,
    ids: string[],
  ) => {
    const map = new Map(list.map((x) => [x.id, x]));
    const prev = list;
    setList(ids.map((id, i) => ({ ...map.get(id)!, sort_order: i })));
    const res = await reorderRowsAction(table, ids);
    if (!res.ok) setList(prev);
    setToast({ ok: res.ok, message: res.message });
  };

  const handleDuplicate = async (table: "nav_items" | "social_links", id: string) => {
    setBusy(true);
    const res = await duplicateRowAction(table, id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (!res.ok || !res.data) return;
    if (table === "nav_items") {
      const s = res.data as NavItemRow;
      setNavItems((p) => [...p, s]);
      setSelNavId(s.id);
      setNavDraft({ ...s });
      setNavDirty(false);
    } else {
      const s = res.data as SocialLinkRow;
      setSocials((p) => [...p, s]);
      setSelSocId(s.id);
      setSocDraft({ ...s });
      setSocDirty(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) return;
    setBusy(true);
    const res = await deleteRowAction(confirmDel.table, confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      if (confirmDel.table === "nav_items") {
        const next = navItems.filter((x) => x.id !== confirmDel.id);
        setNavItems(next);
        setSelNavId(next[0]?.id ?? null);
        setNavDraft(next[0] ? { ...next[0] } : { label: "", href: "/", is_visible: true });
        setNavDirty(false);
      } else {
        const next = socials.filter((x) => x.id !== confirmDel.id);
        setSocials(next);
        setSelSocId(next[0]?.id ?? null);
        setSocDraft(next[0] ? { ...next[0] } : { label: "", href: "https://", handle: "", is_visible: true });
        setSocDirty(false);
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
          aria-selected={tab === "nav"}
          className={`adm-tab ${tab === "nav" ? "is-active" : ""}`}
          onClick={() => setTab("nav")}
        >
          Header & Footer Menu ({navItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "socials"}
          className={`adm-tab ${tab === "socials" ? "is-active" : ""}`}
          onClick={() => setTab("socials")}
        >
          Social & Profile Links ({socials.length})
        </button>
      </div>

      {tab === "nav" ? (
        <div className="adm-workspace">
          <MasterList
            title="Menu Links"
            count={navItems.length}
            selectedId={selNavId}
            search={navSearch}
            onSearchChange={setNavSearch}
            onSelect={(id) => {
              const found = navItems.find((x) => x.id === id);
              if (found) {
                setSelNavId(id);
                setNavDraft({ ...found });
                setNavDirty(false);
              }
            }}
            onNew={() => {
              setSelNavId(null);
              setNavDraft({ label: "", href: "/", is_visible: true });
              setNavDirty(true);
            }}
            newLabel="+ Add link"
            onReorder={(ids) => reorder("nav_items", navItems, setNavItems, ids)}
            items={visNav.map((n) => ({
              id: n.id,
              title: n.label,
              subtitle: `${n.href}${!n.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveNav}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{navDraft.id ? "Editing navigation item" : "New navigation item"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>{navDraft.label || "Untitled link"}{navDirty ? " •" : ""}</h2>
              </div>
              <div className="adm-row">
                {navDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("nav_items", navDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() => setConfirmDel({ table: "nav_items", id: navDraft.id!, label: navDraft.label })}
                    >
                      Delete
                    </button>
                  </>
                )}
                <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                  {busy ? "Saving…" : "Save link"}
                </button>
              </div>
            </div>

            <div className="adm-form-grid">
              <label className="adm-field">
                <span className="adm-field__label">Display Label</span>
                <input
                  required
                  value={navDraft.label}
                  onChange={(e) => { setNavDraft({ ...navDraft, label: e.target.value }); setNavDirty(true); }}
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Route / URL</span>
                <input
                  required
                  value={navDraft.href}
                  onChange={(e) => { setNavDraft({ ...navDraft, href: e.target.value }); setNavDirty(true); }}
                  placeholder="/projects"
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={navDraft.is_visible}
                    onChange={(e) => { setNavDraft({ ...navDraft, is_visible: e.target.checked }); setNavDirty(true); }}
                  />
                  Show in header, mobile drawer & footer
                </label>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="adm-workspace">
          <MasterList
            title="Social Links"
            count={socials.length}
            selectedId={selSocId}
            search={socSearch}
            onSearchChange={setSocSearch}
            onSelect={(id) => {
              const found = socials.find((x) => x.id === id);
              if (found) {
                setSelSocId(id);
                setSocDraft({ ...found });
                setSocDirty(false);
              }
            }}
            onNew={() => {
              setSelSocId(null);
              setSocDraft({ label: "", href: "https://", handle: "", is_visible: true });
              setSocDirty(true);
            }}
            newLabel="+ Add social"
            onReorder={(ids) => reorder("social_links", socials, setSocials, ids)}
            items={visSoc.map((s) => ({
              id: s.id,
              title: s.label,
              subtitle: `${s.handle}${!s.is_visible ? " · Hidden" : ""}`,
            }))}
          />

          <form className="adm-detail" onSubmit={handleSaveSocial}>
            <div className="adm-detail__bar">
              <div>
                <p className="adm-eyebrow">{socDraft.id ? "Editing social link" : "New social link"}</p>
                <h2 style={{ fontSize: "1.2rem" }}>{socDraft.label || "Untitled profile"}{socDirty ? " •" : ""}</h2>
              </div>
              <div className="adm-row">
                {socDraft.id && (
                  <>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      disabled={busy}
                      onClick={() => handleDuplicate("social_links", socDraft.id!)}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() => setConfirmDel({ table: "social_links", id: socDraft.id!, label: socDraft.label })}
                    >
                      Delete
                    </button>
                  </>
                )}
                <button type="submit" className="adm-btn adm-btn--accent" disabled={busy}>
                  {busy ? "Saving…" : "Save link"}
                </button>
              </div>
            </div>

            <div className="adm-form-grid">
              <label className="adm-field">
                <span className="adm-field__label">Platform Name</span>
                <input
                  required
                  value={socDraft.label}
                  onChange={(e) => { setSocDraft({ ...socDraft, label: e.target.value }); setSocDirty(true); }}
                  placeholder="LinkedIn"
                />
              </label>

              <label className="adm-field">
                <span className="adm-field__label">Handle Display</span>
                <input
                  value={socDraft.handle}
                  onChange={(e) => { setSocDraft({ ...socDraft, handle: e.target.value }); setSocDirty(true); }}
                  placeholder="in/aaditajay"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span className="adm-field__label">Profile URL</span>
                <input
                  required
                  value={socDraft.href}
                  onChange={(e) => { setSocDraft({ ...socDraft, href: e.target.value }); setSocDirty(true); }}
                  placeholder="https://www.linkedin.com/in/..."
                />
              </label>

              <div className="adm-row adm-span-2">
                <label className="adm-switch">
                  <input
                    type="checkbox"
                    checked={socDraft.is_visible}
                    onChange={(e) => { setSocDraft({ ...socDraft, is_visible: e.target.checked }); setSocDirty(true); }}
                  />
                  Show in closing CTA, contact page & footer
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDel)}
        title={`Delete "${confirmDel?.label}"?`}
        body="This removes the link from your drafts immediately."
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
