"use client";

import { useMemo, useState } from "react";
import type { Event } from "@/content/events";
import { altFor } from "./bits";
import ItemModal, { type ItemModalData } from "./ItemModal";
import LiquidGlassCarousel from "./ui/LiquidGlassCarousel";

/** Events fed into Aadit's liquid glass carousel, with preview modal on click. */
export default function EventsCarousel({ events, placeholder: PLACEHOLDER }: { events: Event[]; placeholder: string }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const key = events.map((e) => `${e.slug}:${e.image ?? ""}:${e.title}`).join("|");
  // Stable array: the carousel rebuilds its WebGL scene only if event items actually change.
  const items = useMemo(
    () => events.map((e) => ({ src: e.image ?? PLACEHOLDER, title: e.title, aspect: 16 / 9 })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );

  const selectedEvent = selectedIndex !== null ? events[selectedIndex] ?? null : null;
  const modalData: ItemModalData | null = selectedEvent
    ? {
        eyebrow: selectedEvent.organisation,
        title: selectedEvent.title,
        subtitle: selectedEvent.subtitle,
        image: selectedEvent.image ?? PLACEHOLDER,
        imageAlt: altFor(selectedEvent.image, `${selectedEvent.title} — photograph`),
        description: selectedEvent.about,
        meta: [
          selectedEvent.date ? { label: "Date", value: selectedEvent.date } : null,
          selectedEvent.role ? { label: "My role", value: selectedEvent.role } : null,
          selectedEvent.location ? { label: "Location", value: selectedEvent.location } : null,
        ].filter((x): x is { label: string; value: string } => Boolean(x)),
        href: `/events#${selectedEvent.slug}`,
        ctaLabel: "Know more about this event",
      }
    : null;

  return (
    <>
      <LiquidGlassCarousel
        items={items}
        background="#FAF9F5"
        panelHeight={420}
        gap={14}
        entry={false}
        onItemSelect={(idx) => setSelectedIndex(idx)}
        className="lgc--events"
      />
      <ItemModal item={modalData} onClose={() => setSelectedIndex(null)} />
    </>
  );
}
