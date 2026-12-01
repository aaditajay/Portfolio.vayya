"use client";

import { useMemo, useState } from "react";
import type { Event, UiCopy } from "@/lib/cms/types";
import { defaultUiCopy } from "@/lib/cms/files-source";
import { altFor } from "./bits";
import ItemModal, { type ItemModalData } from "./ItemModal";
import LiquidGlassCarousel from "./ui/LiquidGlassCarousel";

/** Events fed into Aadit's liquid glass carousel, with preview modal on click. */
export default function EventsCarousel({
  events,
  placeholder: PLACEHOLDER,
  ui = defaultUiCopy,
}: {
  events: Event[];
  placeholder: string;
  ui?: UiCopy;
}) {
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
        imageAlt: altFor(selectedEvent.image, `${selectedEvent.title} photograph`),
        description: selectedEvent.about,
        meta: [
          selectedEvent.date ? { label: ui.eventDateLabel, value: selectedEvent.date } : null,
          selectedEvent.role ? { label: ui.eventRoleLabel, value: selectedEvent.role } : null,
          selectedEvent.location ? { label: ui.eventLocationLabel, value: selectedEvent.location } : null,
        ].filter((x): x is { label: string; value: string } => Boolean(x)),
        href: `/events#${selectedEvent.slug}`,
        ctaLabel: ui.eventModalCta,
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
