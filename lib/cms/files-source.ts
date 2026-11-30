/**
 * Content from the local files in content/ (CMS_SOURCE=files, and default
 * values merged onto legacy release snapshots when upgrading schemas).
 * This is the ONLY module that may import content/*.ts values.
 */
import { site, nav, education, skills, certifications, PLACEHOLDER } from "@/content/site";
import { organisations, roles, outcomes } from "@/content/experience";
import { projects, experiments } from "@/content/projects";
import { events, moreInitiatives } from "@/content/events";
import { testimonials, testimonialSlots } from "@/content/testimonials";
import type { HomeSection, PageCopyEntry, SiteContent } from "./types";

export const defaultSiteExtras = {
  portraitAlt: "Aadit Ajay smiling at the camera, wearing a light blue linen shirt.",
  heroImage: "/images/landing.webp",
  heroImageAlt:
    "Aadit seen from behind, hands on hips, looking out over green paddy fields under an overcast sky. His black shirt has an embroidered tiger among flowers.",
  heroWordmark: "AADIT.",
  logoUrl: "/icons/Icon.svg",
  footerCopyright: "© 2026 Aadit Ajay",
  seoTitle: "Aadit Ajay — Project manager by mindset, builder by nature",
  seoTitleTemplate: "%s — Aadit Ajay",
  closingEyebrow: "Last page",
  closingLine: "Good things happen when the right people *get together.*",
  closingAsk: "Have an idea? Let's make something happen.",
  roleOrder: [
    "Project Management Intern",
    "District Lead",
    "Chairman",
    "Campus Lead",
    "Python Development Intern",
    "Strategic Lead",
    "Digital Marketing Intern",
    "Campus Co-Lead",
    "Membership Development Coordinator",
  ],
};

export const defaultHomeSections: HomeSection[] = [
  {
    key: "intro",
    eyebrow: "01 — Hello",
    title: "Where ideas gain momentum.",
    subtitle: "Bringing together people, strategy, and execution to turn ambitious goals into real outcomes.",
    ctaLabel: "More about me",
    ctaHref: "/about",
    itemLimit: null,
    isVisible: true,
  },
  {
    key: "experience",
    eyebrow: "02 — Experience",
    title: "Where I've *worked.*",
    subtitle: "",
    ctaLabel: "Full experience",
    ctaHref: "/experience",
    itemLimit: null,
    isVisible: true,
  },
  {
    key: "projects",
    eyebrow: "03 — Selected work",
    title: "Things I've *built.*",
    subtitle: "",
    ctaLabel: "All projects, in detail",
    ctaHref: "/projects",
    itemLimit: null,
    isVisible: true,
  },
  {
    key: "events",
    eyebrow: "04 — Events & initiatives",
    title: "People, places, *things brought together.*",
    subtitle: "",
    ctaLabel: "The full journal",
    ctaHref: "/events",
    itemLimit: 6,
    isVisible: true,
  },
  {
    key: "testimonials",
    eyebrow: "05 — In other words",
    title: "From people I've *worked with.*",
    subtitle: "",
    ctaLabel: "Testimonials",
    ctaHref: "/testimonials",
    itemLimit: null,
    isVisible: true,
  },
  {
    key: "closing",
    eyebrow: "Last page",
    title: "Good things happen when the right people *get together.*",
    subtitle: "Have an idea? Let's make something happen.",
    ctaLabel: null,
    ctaHref: null,
    itemLimit: null,
    isVisible: true,
  },
];

export const defaultPages: Record<string, PageCopyEntry> = {
  about: {
    seoTitle: "About",
    seoDescription:
      "Who Aadit Ajay is beyond the roles: a final-year CSE student from Kerala drawn to the space between an idea and its execution.",
    eyebrow: "About — Aadit Ajay",
    title: "Where ideas gain momentum.",
    lede: "Bringing together people, strategy, and execution to turn ambitious goals into real outcomes.",
    closingLine: "Building something together is more interesting than building it *alone.*",
    extra: {
      openingEyebrow: "01 — Opening",
      openingTitle: "I'm interested in what happens when people, ideas and technology *come together.*",
      openingParagraphs: [
        "I'm Aadit Ajay, a final-year Computer Science and Engineering student from Kollam, Kerala, with a strong interest in project management, strategy, technology and community building.",
        "Over time I've found myself drawn to roles where I can bring structure to ideas, coordinate people, understand problems and help move initiatives forward.",
        "I like being involved in the bigger picture: understanding why something needs to happen, working out how to make it happen, bringing the right people together, and staying close to execution.",
        "Technology is a big part of how I think and work. I build software projects, experiment with AI tools, explore product ideas, and use technology to solve practical problems.",
      ],
      openingPullQuote: "But what interests me most is the space between an idea and its execution.",
      beliefsEyebrow: "02 — What I believe",
      beliefs: [
        "People are the plan.",
        "Ideas need people who can execute.",
        "Understand the problem first. Technology comes after.",
        "Good management is invisible when it works.",
        "Building together beats building alone.",
      ],
      approachEyebrow: "03 — How I work",
      approachTitle: "Six steps, *roughly in this order.*",
      approach: [
        { title: "Understand the objective", detail: "Why does this need to happen, and what does done actually look like?" },
        { title: "Find the people & resources", detail: "Who needs to be involved, what do we have, and what is missing?" },
        { title: "Create structure", detail: "Turn a loose idea into roles, timelines and a plan everyone can see." },
        { title: "Coordinate execution", detail: "Stay close to the work, keep people connected, clear what is blocking them." },
        { title: "Track & adapt", detail: "Notice early when something drifts, and adjust without losing the goal." },
        { title: "Reach the outcome", detail: "Make sure the work lands somewhere meaningful, not just somewhere finished." },
      ],
      beyondEyebrow: "04 — Beyond work",
      beyondTitle: "What keeps me curious.",
      interests: [
        "Technology & AI",
        "Communities & people",
        "Events & experiences",
        "Product ideas",
        "Leadership & communication",
        "How organisations really operate",
      ],
      eduEyebrow: "Education",
      eduLinkLabel: "See the experience dossier",
      toolkitEyebrow: "05 — Toolkit",
      toolkitTitle: "What I work *with.*",
      certsLabel: "Training & certifications",
    },
  },
  experience: {
    seoTitle: "Experience Dossier",
    seoDescription:
      "A record of work, people and initiatives: Aadit Ajay's roles across µLearn Foundation, µLearn SBC, IEEE SBCE, The Purple Movement and Assistrend AI.",
    eyebrow: "Experience dossier",
    title: "Experience",
    lede: "Different organisations. Different responsibilities. One continuous journey of figuring things out and making things happen.",
    closingLine: null,
    extra: {
      fileRef: "File AA/2026 — Updated Nov 2026",
      subtitle: "A record of work, people & initiatives",
      handnote: "roles overlap — they're grouped by organisation, each with its own dates",
      outcomesEyebrow: "Appendix A",
      outcomesTitle: "Selected work & outcomes",
      outcomesLinkLabel: "Event records",
      endEyebrow: "End of file",
      endTitle: "Most of this is still being written.",
      resumeBtnLabel: "Download resume ↓",
      resumePendingNote: "Being finalised — ask me for it in the meantime.",
      contactLinkLabel: "Get in touch",
    },
  },
  projects: {
    seoTitle: "Projects",
    seoDescription:
      "Selected work by Aadit Ajay: Dark Netra, The Pursuit of Hiring, Being Basheer, Njan Aara, Zindasic and other experiments.",
    eyebrow: "Selected work",
    title: "Ideas, experiments, and *things I've built.*",
    lede: "Some started with a problem. Some started with curiosity. All of them taught me something about building.",
    closingLine: "Got a problem worth *building for?*",
    extra: {
      inDetailLabel: "In detail",
      conceptsTitle: "Unfinished, *on purpose.*",
      conceptsLede: "Concepts and prototypes. Listed here as what they are — not as finished products.",
    },
  },
  events: {
    seoTitle: "Events & Initiatives",
    seoDescription:
      "Events, programmes and partnerships Aadit Ajay has coordinated or contributed to — including Elevate 2026, Amuse 2026, Beyond:80 and the Inside Series.",
    eyebrow: "Events & initiatives",
    title: "People, places, and *things brought together.*",
    lede: "A journal of programmes, partnerships and gatherings — with my actual role in each, not just the organisation's.",
    closingLine: "Planning something that needs *people in a room?*",
    extra: {
      moreEyebrow: "Also on the record",
      moreTitle: "More campus *programmes.*",
    },
  },
  testimonials: {
    seoTitle: "Testimonials",
    seoDescription: "Words from people Aadit Ajay has worked with.",
    eyebrow: "In other words",
    title: "From people I've *worked with.*",
    lede: "What it was like to work together, in their words.",
    closingLine: "Worked with me? I'd love to *hear how it went.*",
    extra: {
      emptyLede:
        "This page is waiting on real words from real people. Nothing here is written by me on anyone's behalf.",
    },
  },
  contact: {
    seoTitle: "Contact",
    seoDescription: "Get in touch with Aadit Ajay about a project, an opportunity, a collaboration or a conversation.",
    eyebrow: "Contact",
    title: "Have something *in mind?*",
    lede: "Whether it's a project, an opportunity, a collaboration, or just an interesting conversation, I'd be happy to connect.",
    closingLine: null,
    extra: {
      whereSuffix: "I usually reply within a few days.",
    },
  },
};

export const filesContent: SiteContent = {
  site: { ...defaultSiteExtras, ...site, resumeUrl: site.resumeUrl ?? null },
  placeholder: PLACEHOLDER,
  nav,
  homeSections: defaultHomeSections,
  pages: defaultPages,
  education,
  skills,
  certifications,
  organisations,
  roles,
  outcomes,
  projects,
  experiments,
  events,
  moreInitiatives,
  testimonials,
  testimonialSlots,
};
