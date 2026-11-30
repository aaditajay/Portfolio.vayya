"use client";

import { useMemo, useRef, useState } from "react";
import { deleteMediaAction, updateMediaMetaAction, uploadMediaAction } from "@/app/admin/actions-media";
import { ConfirmModal, Toast, type ToastState } from "./EditorPrimitives";
import type { MediaAssetItem, MediaCategory } from "@/lib/cms/media";

const CATEGORIES: MediaCategory[] = ["site", "project", "event", "experience", "testimonial", "document"];

function formatBytes(bytes: number | null) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibraryView({ initialAssets }: { initialAssets: MediaAssetItem[] }) {
  const [assets, setAssets] = useState<MediaAssetItem[]>(initialAssets);
  const [selectedId, setSelectedId] = useState<string | null>(initialAssets[0]?.id ?? null);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "storage" | "local">("all");
  const [catFilter, setCatFilter] = useState<"all" | MediaCategory>("all");

  const [uploadCat, setUploadCat] = useState<MediaCategory>("project");
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [confirmDel, setConfirmDel] = useState<MediaAssetItem | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const selected = useMemo(() => assets.find((a) => a.id === selectedId) ?? null, [assets, selectedId]);
  const [metaAlt, setMetaAlt] = useState(selected?.alt ?? "");
  const [metaCaption, setMetaCaption] = useState(selected?.caption ?? "");
  const [metaCat, setMetaCat] = useState<MediaCategory>(selected?.category ?? "site");

  const chooseAsset = (a: MediaAssetItem) => {
    setSelectedId(a.id);
    setMetaAlt(a.alt);
    setMetaCaption(a.caption ?? "");
    setMetaCat(a.category);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (sourceFilter !== "all" && a.source !== sourceFilter) return false;
      if (catFilter !== "all" && a.category !== catFilter) return false;
      if (!q) return true;
      return `${a.name} ${a.alt} ${a.url} ${a.category}`.toLowerCase().includes(q);
    });
  }, [assets, search, sourceFilter, catFilter]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    let uploadedCount = 0;
    let lastUploaded: MediaAssetItem | null = null;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("category", uploadCat);
      fd.set("alt", file.name.replace(/\.[^.]+$/, ""));
      const res = await uploadMediaAction(fd);
      if (res.ok && res.data) {
        uploadedCount++;
        lastUploaded = res.data;
        setAssets((prev) => [res.data!, ...prev]);
      } else {
        setToast({ ok: false, message: res.message });
      }
    }
    setBusy(false);
    if (lastUploaded) {
      chooseAsset(lastUploaded);
      setToast({ ok: true, message: `Uploaded ${uploadedCount} file(s) to Media Library.` });
    }
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || selected.source !== "storage") return;
    setBusy(true);
    const res = await updateMediaMetaAction({
      id: selected.id,
      alt: metaAlt,
      caption: metaCaption || null,
      category: metaCat,
    });
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      setAssets((prev) =>
        prev.map((a) =>
          a.id === selected.id ? { ...a, alt: metaAlt, caption: metaCaption || null, category: metaCat } : a,
        ),
      );
    }
  };

  const handleDelete = async () => {
    if (!confirmDel || confirmDel.source !== "storage") return;
    setBusy(true);
    const res = await deleteMediaAction(confirmDel.id);
    setBusy(false);
    setToast({ ok: res.ok, message: res.message });
    if (res.ok) {
      const next = assets.filter((a) => a.id !== confirmDel.id);
      setAssets(next);
      if (next[0]) chooseAsset(next[0]);
      else setSelectedId(null);
    }
    setConfirmDel(null);
  };

  return (
    <>
      <section
        className={`adm-dropzone ${dragOver ? "is-dragover" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleUploadFiles(e.dataTransfer.files);
        }}
      >
        <div className="adm-stack" style={{ gap: "0.25rem" }}>
          <p className="adm-eyebrow">Upload to Supabase Storage (bucket: media)</p>
          <p className="adm-muted" style={{ fontSize: "0.86rem" }}>
            Drop images or PDFs here (WebP, PNG, JPG, SVG, AVIF, PDF up to 15 MB).
          </p>
        </div>

        <div className="adm-row">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value as MediaCategory)}
            aria-label="Upload category"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            accept="image/*,application/pdf"
            onChange={(e) => {
              void handleUploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className="adm-btn adm-btn--accent"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            {busy ? "Uploading…" : "Select files"}
          </button>
        </div>
      </section>

      <div className="adm-workspace adm-workspace--media">
        <section className="adm-card" style={{ gap: "0.9rem" }}>
          <div className="adm-row adm-row--between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename, alt, URL…"
              style={{ flex: "1 1 220px" }}
            />
            <div className="adm-row" style={{ gap: "0.35rem" }}>
              {(["all", "storage", "local"] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  className={`adm-btn adm-btn--sm ${sourceFilter === src ? "adm-btn--accent" : "adm-btn--ghost"}`}
                  onClick={() => setSourceFilter(src)}
                >
                  {src === "all" ? "All sources" : src === "storage" ? "Uploaded" : "Bundled"}
                </button>
              ))}
            </div>
          </div>

          <div className="adm-row" style={{ gap: "0.35rem" }}>
            <button
              type="button"
              className={`adm-btn adm-btn--sm ${catFilter === "all" ? "adm-btn--accent" : "adm-btn--ghost"}`}
              onClick={() => setCatFilter("all")}
            >
              All ({assets.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`adm-btn adm-btn--sm ${catFilter === cat ? "adm-btn--accent" : "adm-btn--ghost"}`}
                onClick={() => setCatFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="adm-media-grid">
            {filtered.map((a) => {
              const isPdf = a.mime === "application/pdf";
              return (
                <div key={a.id} className={`adm-asset ${selectedId === a.id ? "is-selected" : ""}`}>
                  <button type="button" className="adm-asset__preview" onClick={() => chooseAsset(a)}>
                    {isPdf ? (
                      <span className="adm-muted" style={{ fontSize: "0.82rem" }}>
                        PDF
                      </span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={encodeURI(a.url)} alt={a.alt || a.name} />
                    )}
                    <span className="adm-asset__badge">{a.source === "storage" ? "Upload" : "Bundled"}</span>
                  </button>
                  <div className="adm-asset__body">
                    <span className="adm-asset__name" title={a.name}>
                      {a.name}
                    </span>
                    <span className="adm-asset__meta">
                      {a.category} · {formatBytes(a.bytes)}
                    </span>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && <p className="adm-muted">No matching assets.</p>}
          </div>
        </section>

        <aside className="adm-detail" aria-label="Asset inspector">
          {!selected ? (
            <p className="adm-muted">Select an asset to inspect its path, metadata, or remove unused uploads.</p>
          ) : (
            <>
              <div>
                <p className="adm-eyebrow">
                  {selected.source === "storage" ? "Supabase Storage asset" : "Bundled /public file"}
                </p>
                <h2 style={{ fontSize: "1.08rem", wordBreak: "break-word" }}>{selected.name}</h2>
              </div>

              <div className="adm-thumb" style={{ width: "100%", aspectRatio: "16 / 10" }}>
                {selected.mime === "application/pdf" ? (
                  <span>PDF Document</span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={encodeURI(selected.url)} alt={selected.alt || selected.name} />
                )}
              </div>

              <div className="adm-field">
                <span className="adm-field__label">URL / Path</span>
                <div className="adm-row">
                  <input readOnly value={selected.url} style={{ flex: 1, fontSize: "0.78rem" }} />
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    onClick={() => {
                      navigator.clipboard?.writeText(selected.url);
                      setToast({ ok: true, message: "Copied asset URL." });
                    }}
                  >
                    Copy
                  </button>
                </div>
              </div>

              <p className="adm-muted" style={{ fontSize: "0.8rem" }}>
                Type: {selected.mime} · Size: {formatBytes(selected.bytes)}
              </p>

              {selected.source === "storage" ? (
                <form className="adm-stack" onSubmit={handleSaveMeta}>
                  <label className="adm-field">
                    <span className="adm-field__label">Category</span>
                    <select value={metaCat} onChange={(e) => setMetaCat(e.target.value as MediaCategory)}>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="adm-field">
                    <span className="adm-field__label">Alt text</span>
                    <input value={metaAlt} onChange={(e) => setMetaAlt(e.target.value)} />
                  </label>
                  <label className="adm-field">
                    <span className="adm-field__label">Caption</span>
                    <input value={metaCaption} onChange={(e) => setMetaCaption(e.target.value)} />
                  </label>
                  <div className="adm-row adm-row--between">
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      disabled={busy}
                      onClick={() => setConfirmDel(selected)}
                    >
                      Delete asset
                    </button>
                    <button type="submit" className="adm-btn adm-btn--accent adm-btn--sm" disabled={busy}>
                      Save info
                    </button>
                  </div>
                </form>
              ) : (
                <p className="adm-muted" style={{ fontSize: "0.82rem" }}>
                  Bundled assets live under `/public` in your repository and can be selected from any image picker.
                </p>
              )}
            </>
          )}
        </aside>
      </div>

      <ConfirmModal
        open={Boolean(confirmDel)}
        title={`Delete "${confirmDel?.name}"?`}
        body="Deletion checks whether any draft project, concept, event, testimonial, or site setting still uses this asset before removing it from Supabase Storage."
        busy={busy}
        onCancel={() => setConfirmDel(null)}
        onConfirm={handleDelete}
      />
      <Toast state={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
