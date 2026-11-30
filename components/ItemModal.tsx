"use client";

import Link from "next/link";
import { useEffect } from "react";

export type ItemModalData = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  image: string;
  imageAlt: string;
  description: string;
  meta?: Array<{ label: string; value: string }>;
  tags?: string[];
  href: string;
  ctaLabel: string;
};

/**
 * Lightweight accessible preview modal used by ProjectsArc and EventsCarousel
 * to show a concise summary and deep-link to the exact record on /projects or /events.
 */
export default function ItemModal({
  item,
  onClose,
}: {
  item: ItemModalData | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="item-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="item-modal__card">
        <button
          type="button"
          className="item-modal__close"
          onClick={onClose}
          aria-label="Close preview"
        >
          Close ×
        </button>

        <div className="item-modal__media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={encodeURI(item.image)} alt={item.imageAlt} />
        </div>

        <div className="item-modal__body">
          <p className="item-modal__eyebrow">{item.eyebrow}</p>
          <h3 id="item-modal-title" className="item-modal__title">
            {item.title}
          </h3>
          {item.subtitle && <p className="item-modal__sub">{item.subtitle}</p>}
          <p className="item-modal__desc">{item.description}</p>

          {item.meta && item.meta.length > 0 && (
            <dl className="item-modal__meta">
              {item.meta.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {item.tags && item.tags.length > 0 && (
            <ul className="stack item-modal__tags">
              {item.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}

          <div className="item-modal__foot">
            <Link href={item.href} className="arrow-link" onClick={onClose}>
              <span>{item.ctaLabel}</span>
              <span className="arrow-link__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
