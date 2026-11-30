"use client";

import { useState, type ReactNode } from "react";
import { arrayMove } from "./EditorPrimitives";

export type MasterItem = {
  id: string;
  title: string;
  subtitle?: string;
  badges?: ReactNode;
};

export function MasterList({
  title,
  count,
  items,
  selectedId,
  search,
  onSearchChange,
  searchPlaceholder = "Filter items…",
  onSelect,
  onNew,
  newLabel = "+ New",
  onReorder,
  reorderDisabled = false,
  headerExtra,
}: {
  title: string;
  count: number;
  items: MasterItem[];
  selectedId: string | null;
  search: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  onSelect: (id: string) => void;
  onNew?: () => void;
  newLabel?: string;
  onReorder?: (orderedIds: string[]) => void;
  reorderDisabled?: boolean;
  headerExtra?: ReactNode;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const canReorder = Boolean(onReorder) && !reorderDisabled && !search.trim() && items.length > 1;

  const move = (from: number, to: number) => {
    if (!onReorder || to < 0 || to >= items.length || from === to) return;
    const next = arrayMove(items, from, to);
    onReorder(next.map((i) => i.id));
  };

  return (
    <aside className="adm-master" aria-label={title}>
      <div className="adm-master__head">
        <div className="adm-row adm-row--between">
          <span className="adm-eyebrow" style={{ margin: 0 }}>
            {title} ({count})
          </span>
          {onNew && (
            <button type="button" className="adm-btn adm-btn--accent adm-btn--sm" onClick={onNew}>
              {newLabel}
            </button>
          )}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={`Search ${title.toLowerCase()}`}
        />

        {headerExtra}
      </div>

      <ul className="adm-master__list">
        {items.length === 0 && (
          <li style={{ padding: "1.1rem 0.75rem" }}>
            <span className="adm-muted" style={{ fontSize: "0.85rem" }}>
              No matching records.
            </span>
          </li>
        )}
        {items.map((item, idx) => {
          const isSelected = item.id === selectedId;
          return (
            <li
              key={item.id}
              className={`adm-item ${isSelected ? "is-selected" : ""} ${dragIdx === idx ? "is-dragging" : ""}`}
              draggable={canReorder}
              onDragStart={() => setDragIdx(idx)}
              onDragEnd={() => setDragIdx(null)}
              onDragOver={(e) => {
                if (!canReorder || dragIdx === null || dragIdx === idx) return;
                e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (!canReorder || dragIdx === null || dragIdx === idx) return;
                move(dragIdx, idx);
                setDragIdx(null);
              }}
            >
              <span
                className="adm-drag"
                title={canReorder ? "Drag to reorder" : "Clear filter to reorder"}
                style={{ opacity: canReorder ? 1 : 0.28, cursor: canReorder ? "grab" : "default" }}
                aria-hidden="true"
              >
                ⋮⋮
              </span>

              <button type="button" className="adm-item__main" onClick={() => onSelect(item.id)}>
                <span className="adm-item__title">{item.title}</span>
                {(item.subtitle || item.badges) && (
                  <span className="adm-item__sub">
                    {item.subtitle}
                    {item.badges}
                  </span>
                )}
              </button>

              {onReorder && (
                <div className="adm-item__actions">
                  <button
                    type="button"
                    className="adm-icon-btn"
                    title="Move up"
                    aria-label={`Move ${item.title} up`}
                    disabled={!canReorder || idx === 0}
                    onClick={() => move(idx, idx - 1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="adm-icon-btn"
                    title="Move down"
                    aria-label={`Move ${item.title} down`}
                    disabled={!canReorder || idx === items.length - 1}
                    onClick={() => move(idx, idx + 1)}
                  >
                    ↓
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
