"use client";

import { useEffect, useState } from "react";
import type { MediaCategory } from "@/lib/cms/media";
import MediaPickerModal from "./MediaPickerModal";

export type ToastState = { ok: boolean; message: string } | null;

export function Toast({ state, onDismiss }: { state: ToastState; onDismiss: () => void }) {
  useEffect(() => {
    if (!state) return;
    const t = setTimeout(onDismiss, 4500);
    return () => clearTimeout(t);
  }, [state, onDismiss]);

  if (!state) return null;
  return (
    <div className={`adm-toast ${state.ok ? "adm-toast--ok" : "adm-toast--err"}`} role="status">
      <span>{state.message}</span>
      <button type="button" className="adm-icon-btn" onClick={onDismiss} aria-label="Dismiss notification">
        ×
      </button>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  body,
  confirmLabel = "Delete",
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      className="adm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div className="adm-modal">
        <p className="adm-eyebrow">Confirm action</p>
        <h2 id="adm-confirm-title">{title}</h2>
        <p className="adm-muted">{body}</p>
        <div className="adm-row" style={{ justifyContent: "flex-end", marginTop: "0.35rem" }}>
          <button type="button" className="adm-btn adm-btn--ghost" disabled={busy} onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="adm-btn adm-btn--danger" disabled={busy} onClick={onConfirm}>
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function TagListField({
  label,
  values,
  onChange,
  placeholder = "Add item and press Enter",
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) onChange([...values, clean]);
    setDraft("");
  };
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      {values.length > 0 && (
        <div className="adm-chips">
          {values.map((tag, idx) => (
            <span key={`${tag}-${idx}`} className="adm-chip">
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => onChange(values.filter((_, i) => i !== idx))}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="adm-row">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          style={{ flex: "1 1 200px" }}
        />
        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={add}>
          Add
        </button>
      </div>
    </div>
  );
}

export function PairListField({
  label,
  pairs,
  onChange,
  figPlaceholder = "Figure (e.g. 90%)",
  labelPlaceholder = "Label (e.g. accuracy)",
}: {
  label: string;
  pairs: { figure: string; label: string }[];
  onChange: (next: { figure: string; label: string }[]) => void;
  figPlaceholder?: string;
  labelPlaceholder?: string;
}) {
  return (
    <div className="adm-field">
      <div className="adm-row adm-row--between">
        <span className="adm-field__label">{label}</span>
        <button
          type="button"
          className="adm-btn adm-btn--ghost adm-btn--sm"
          onClick={() => onChange([...pairs, { figure: "", label: "" }])}
        >
          + Add stat
        </button>
      </div>
      <div className="adm-pairs">
        {pairs.map((p, idx) => (
          <div key={idx} className="adm-pair">
            <input
              value={p.figure}
              placeholder={figPlaceholder}
              onChange={(e) => {
                const next = pairs.slice();
                next[idx] = { ...p, figure: e.target.value };
                onChange(next);
              }}
            />
            <input
              value={p.label}
              placeholder={labelPlaceholder}
              onChange={(e) => {
                const next = pairs.slice();
                next[idx] = { ...p, label: e.target.value };
                onChange(next);
              }}
            />
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Remove stat"
              onClick={() => onChange(pairs.filter((_, i) => i !== idx))}
            >
              ×
            </button>
          </div>
        ))}
        {pairs.length === 0 && <p className="adm-muted">No stats attached yet.</p>}
      </div>
    </div>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  placeholder = "/images/projects/example.webp",
  category = "site",
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  category?: MediaCategory;
}) {
  const [broken, setBroken] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [value]);

  const isPdf = value.toLowerCase().includes(".pdf");

  return (
    <div className="adm-field adm-span-2">
      <div className="adm-row adm-row--between">
        <span className="adm-field__label">{label}</span>
        <button
          type="button"
          className="adm-btn adm-btn--ghost adm-btn--sm"
          onClick={() => setPickerOpen(true)}
        >
          Browse / Upload media
        </button>
      </div>
      <div className="adm-imgbox">
        <div className="adm-thumb">
          {value && isPdf ? (
            <span>PDF</span>
          ) : value && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={encodeURI(value)} alt="" onError={() => setBroken(true)} />
          ) : (
            <span>{broken ? "Missing" : "None"}</span>
          )}
        </div>
        <div className="adm-stack">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
          <p className="adm-muted" style={{ fontSize: "0.78rem" }}>
            Select from uploaded Supabase Storage media or bundled `/public` files, or paste a valid URL/path.
          </p>
        </div>
      </div>
      <MediaPickerModal
        open={pickerOpen}
        currentValue={value}
        defaultCategory={category}
        onSelect={onChange}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}

export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}

export function arrayMove<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const copy = list.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}
