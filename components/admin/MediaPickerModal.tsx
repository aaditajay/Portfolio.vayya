"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { uploadMediaAction } from "@/app/admin/actions-media";
import type { MediaAssetItem, MediaCategory } from "@/lib/cms/media";

const FILTER_TABS: ("all" | MediaCategory)[] = ["all", "project", "event", "site", "testimonial", "document"];

function formatBytes(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaPickerModal({
  open,
  currentValue,
  defaultCategory = "site",
  onSelect,
  onClose,
}: {
  open: boolean;
  currentValue?: string;
  defaultCategory?: MediaCategory;
  onSelect: (url: string) => void;
  onClose: () => void;
}) {
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | MediaCategory>("all");
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch("/api/admin/media")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => {
        if (!cancelled) setAssets(Array.isArray(d.assets) ? d.assets : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load media");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (catFilter !== "all" && a.category !== catFilter) return false;
      if (!q) return true;
      return `${a.name} ${a.alt} ${a.url} ${a.category}`.toLowerCase().includes(q);
    });
  }, [assets, search, catFilter]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    const fd = new FormData();
    fd.set("file", file);
    fd.set("category", defaultCategory);
    fd.set("alt", file.name.replace(/\.[^.]+$/, ""));
    const res = await uploadMediaAction(fd);
    setUploading(false);
    if (!res.ok || !res.data) {
      setError(res.message);
      return;
    }
    setAssets((prev) => [res.data!, ...prev]);
    onSelect(res.data.url);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="adm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading) onClose();
      }}
    >
      <div className="adm-modal adm-modal--wide">
        <div className="adm-row adm-row--between">
          <div>
            <p className="adm-eyebrow">Media Library</p>
            <h2 id="adm-picker-title">Choose or upload an asset</h2>
          </div>
          <div className="adm-row">
            <input
              ref={fileRef}
              type="file"
              hidden
              accept="image/*,application/pdf"
              onChange={(e) => {
                void handleUpload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="adm-btn adm-btn--accent adm-btn--sm"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? "Uploading…" : "Upload new"}
            </button>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="adm-stack" style={{ gap: "0.55rem" }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename, alt text, path…"
          />
          <div className="adm-row" style={{ gap: "0.35rem" }}>
            {FILTER_TABS.map((cat) => (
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
          {error && <p className="adm-error">{error}</p>}
        </div>

        <div className="adm-modal__scroll">
          {loading ? (
            <p className="adm-muted">Loading library…</p>
          ) : filtered.length === 0 ? (
            <p className="adm-muted">No matching assets.</p>
          ) : (
            <div className="adm-media-grid">
              {filtered.map((asset) => {
                const selected = currentValue === asset.url;
                const isPdf = asset.mime === "application/pdf";
                return (
                  <div key={asset.id} className={`adm-asset ${selected ? "is-selected" : ""}`}>
                    <button
                      type="button"
                      className="adm-asset__preview"
                      onClick={() => {
                        onSelect(asset.url);
                        onClose();
                      }}
                    >
                      {isPdf ? (
                        <span className="adm-muted" style={{ fontSize: "0.8rem" }}>
                          PDF Document
                        </span>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={encodeURI(asset.url)} alt={asset.alt || asset.name} />
                      )}
                      <span className="adm-asset__badge">
                        {asset.source === "storage" ? "Upload" : "Bundled"}
                      </span>
                    </button>
                    <div className="adm-asset__body">
                      <span className="adm-asset__name" title={asset.name}>
                        {asset.name}
                      </span>
                      <span className="adm-asset__meta">
                        {asset.category}
                        {asset.bytes ? ` · ${formatBytes(asset.bytes)}` : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="adm-row adm-row--between">
          <span className="adm-muted" style={{ fontSize: "0.8rem" }}>
            Showing {filtered.length} asset(s) from Supabase Storage and `/public`.
          </span>
          {currentValue && (
            <button
              type="button"
              className="adm-btn adm-btn--ghost adm-btn--sm"
              onClick={() => {
                onSelect("");
                onClose();
              }}
            >
              Clear selection
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
