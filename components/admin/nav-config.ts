export type AdminNavItem = {
  href: string;
  label: string;
  meta: string;
  phase: 1 | 2 | 3 | 4 | 5;
};

export type AdminNavGroup = {
  group: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Control Room", meta: "Status & counts", phase: 1 },
    ],
  },
  {
    group: "Website Content",
    items: [
      { href: "/admin/homepage", label: "Homepage", meta: "Hero, sections, limits", phase: 1 },
      { href: "/admin/about", label: "About Page", meta: "Story, beliefs, steps", phase: 1 },
      { href: "/admin/navigation", label: "Navigation & Footer", meta: "Menus & links", phase: 1 },
      { href: "/admin/settings", label: "Settings & SEO", meta: "Identity & metadata", phase: 1 },
    ],
  },
  {
    group: "Professional Profile",
    items: [
      { href: "/admin/experience", label: "Experience", meta: "Orgs, roles, outcomes", phase: 1 },
      { href: "/admin/profile", label: "Education & Skills", meta: "Credentials & toolkit", phase: 1 },
      { href: "/admin/testimonials", label: "Testimonials & More", meta: "Quotes & programmes", phase: 1 },
    ],
  },
  {
    group: "Portfolio",
    items: [
      { href: "/admin/projects", label: "Projects", meta: "Work & concepts", phase: 1 },
      { href: "/admin/events", label: "Events", meta: "Initiatives & talks", phase: 1 },
    ],
  },
  {
    group: "Media & Publishing",
    items: [
      { href: "/admin/media", label: "Media Library", meta: "Uploads & assets", phase: 1 },
      { href: "/admin/publishing", label: "Preview & Releases", meta: "Drafts & rollback", phase: 1 },
    ],
  },
];

export const ADMIN_SECTION_BY_PATH: Record<string, { group: string; item: AdminNavItem }> = Object.fromEntries(
  ADMIN_NAV.flatMap((g) => g.items.map((item) => [item.href, { group: g.group, item }])),
);
