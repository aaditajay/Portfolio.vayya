"use client";

import { useMemo, useState } from "react";
import ArcCardCarousel, { type ArcCardItem } from "./ArcCardCarousel";
import ItemModal, { type ItemModalData } from "./ItemModal";
import { altFor } from "./bits";
import type { Project, UiCopy } from "@/lib/cms/types";
import { defaultUiCopy } from "@/lib/cms/files-source";

/** The five projects as 16:9 cards on the arc, with quick-view modal on selection. */
export default function ProjectsArc({
  projects,
  placeholder: PLACEHOLDER,
  ui = defaultUiCopy,
}: {
  projects: Project[];
  placeholder: string;
  ui?: UiCopy;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const items: ArcCardItem[] = useMemo(
    () =>
      projects.map((p) => ({
        src: p.image ?? PLACEHOLDER,
        alt: altFor(p.image, `${p.name} screenshot`),
        title: p.name,
        meta: [p.category, p.stack.slice(0, 3).join(", ")].filter(Boolean).join("  ·  "),
      })),
    [projects, PLACEHOLDER]
  );

  const selectedProject = selectedIndex !== null ? projects[selectedIndex] ?? null : null;
  const modalData: ItemModalData | null = selectedProject
    ? {
        eyebrow: `${selectedProject.number} · ${selectedProject.category}`,
        title: selectedProject.name,
        subtitle: selectedProject.kicker,
        image: selectedProject.image ?? PLACEHOLDER,
        imageAlt: altFor(selectedProject.image, `${selectedProject.name} screenshot`),
        description: `${selectedProject.intro} ${selectedProject.what}`,
        tags: selectedProject.stack,
        href: `/projects#${selectedProject.slug}`,
        ctaLabel: ui.projectModalCta,
      }
    : null;

  return (
    <>
      <ArcCardCarousel
        items={items}
        loop={false}
        height="calc(100svh - 72px)"
        offsetTop={72}
        scrollPerCard={0.45}
        radius={14}
        onItemSelect={(idx) => setSelectedIndex(idx)}
        ariaLabel="Projects"
      />
      <ItemModal item={modalData} onClose={() => setSelectedIndex(null)} />
    </>
  );
}
