import { PLACEHOLDER } from "./site";

/**
 * Events & initiatives. Only describe Aadit's role where it is confirmed;
 * otherwise leave `role: null` (renders "Role to confirm").
 * Images are 16:9; /images/placeholders/ ones are labelled stand-ins for real photos.
 */
export type Event = {
  /** Section the event is listed under on the Events page. */
  group?: string;
  slug: string;
  title: string;
  subtitle?: string;
  date: string | null;
  location: string | null;
  organisation: string;
  role: string | null;
  about: string;
  contribution: string | null;
  facts?: { figure: string; label: string }[];
  image: string | null;
  featured?: boolean;
};

/** Listed in this order, grouped by organisation. */
export const events: Event[] = [
  {
    slug: "amuse-2026",
    group: "µLearn Foundation",
    title: "Amuse 2026",
    date: "11–12 July 2026",
    location: "Austin Technologies, Technopark Phase 4",
    organisation: "µLearn Foundation",
    role: "Core Coordinator",
    about: "A two-day gathering for selected µLearn interns and interest group (IG) leaders.",
    contribution: "Served as one of the core coordinators of the gathering.",
    image: "/images/Events/Amuse 26.webp",
    featured: true,
  },
  {
    slug: "huddle-global-2026",
    group: "µLearn Foundation",
    title: "Huddle Global 2026",
    subtitle: "Beyond Borders + Tech Unplugged",
    date: "Dec 2026 (Placeholder date)",
    location: "Trivandrum, Kerala (Placeholder venue)",
    organisation: "µLearn Foundation",
    role: "Program & Ecosystem Coordination (Placeholder)",
    about:
      "µLearn Foundation hosted two initiatives at Huddle Global 2026 — Tech Unplugged (a deep-tech mentorship space at the Startup Conclave pairing startup founders with experienced mentors) and AI Evolve → Beyond Borders (uniting AI enthusiasts, innovators, founders, and industry leaders to connect regional innovation with global opportunities).",
    contribution:
      "Helped coordinate both initiatives, connecting founders, emerging talent, mentors, and industry leaders across the conclave.",
    image: "/images/Events/Huddle Global.webp",
    featured: true,
  },
  {
    slug: "mutate-2026",
    group: "µLearn Foundation",
    title: "Mutate '26",
    date: "2026 (Placeholder date)",
    location: "Kerala (Placeholder venue)",
    organisation: "µLearn Foundation",
    role: "Core Organizer",
    about:
      "µLearn Foundation's annual flagship leadership training program shaping the next generation of campus leads across Kerala, bringing together 100+ campus leads for an intensive two-day sprint in systems, mindset, and networks.",
    contribution:
      "Responsible for end-to-end execution — coordinating logistics, managing cross-functional teams, and keeping the two-day program running with precision and energy.",
    facts: [
      { figure: "100+", label: "campus leads across Kerala" },
      { figure: "2 days", label: "flagship leadership training" },
    ],
    image: "/images/Events/Mutate 26.webp",
    featured: true,
  },
  {
    slug: "elevate-2026",
    group: "HR Evolve",
    title: "Elevate 2026",
    date: "19 November 2026",
    location: "Travancore Hall, Technopark Phase I, Thiruvananthapuram",
    organisation: "HR Evolve",
    role: "Digital Presence & Operations Lead",
    about:
      "An HR conclave by HR Evolve that brought HR professionals and leaders together around the future of work, human potential, and intelligent technology.",
    contribution:
      "Maintained the complete digital presence for HR Evolve at Elevate 2026 and served in charge of end-to-end event operations.",
    image: "/images/Events/Elevate 26.webp",
    featured: true,
  },
  {
    slug: "beyond-80",
    group: "Purple Movement",
    title: "Beyond:80",
    date: "Oct 2025 (Placeholder date)",
    location: "Trivandrum, Kerala (Placeholder venue)",
    organisation: "The Purple Movement",
    role: "Strategic Lead",
    about: "A Purple Movement gathering that brought together 250+ delegates.",
    contribution: "Led the strategy for the event as the movement's Strategic Lead.",
    facts: [{ figure: "250+", label: "delegates" }],
    image: "/images/Events/Beyond_80.webp",
    featured: true,
  },
  {
    slug: "ai-compassion",
    group: "Purple Movement",
    title: "AI + Compassion",
    subtitle: "A global 24-hour relay",
    date: "Nov 2025 (Placeholder date)",
    location: "Online · global",
    organisation: "The Purple Movement",
    role: "Contributor",
    about: "A 24-hour relay around AI and compassion that engaged 200+ leaders across 10+ countries.",
    contribution: "Contributed to the relay while serving as The Purple Movement's Strategic Lead.",
    facts: [
      { figure: "200+", label: "leaders" },
      { figure: "10+", label: "countries" },
      { figure: "24h", label: "relay" },
    ],
    image: "/images/Events/Ai+Compassion.webp",
  },
  {
    slug: "inside-series",
    group: "On campus",
    title: "Inside Series",
    subtitle: "Inside Amazon · Inside UST",
    date: "2025 – 2026 (Placeholder dates)",
    location: "Sree Buddha College of Engineering",
    organisation: "µLearn SBC",
    role: "Campus Organiser & Host (Placeholder)",
    about:
      "A campus session series that brings people from well-known companies in to talk about how things work on the inside.",
    contribution:
      "Planned speaker outreach, managed student registrations, and coordinated campus logistics across multiple industry sessions.",
    facts: [
      { figure: "145", label: "registrations for Inside Amazon" },
      { figure: "70+", label: "attended Inside Amazon" },
    ],
    image: PLACEHOLDER,
  },
];

export type CampusInitiative = {
  name: string;
  role: string;
  date: string;
  summary: string;
};

/** Campus programmes with placeholder details until final records are added. */
export const moreInitiatives: CampusInitiative[] = [
  {
    name: "Audere '26",
    role: "Campus Lead · Event Strategy (Placeholder)",
    date: "2026",
    summary: "Flagship campus programme focused on student showcases, peer learning, and hands-on challenges.",
  },
  {
    name: "UI Forge",
    role: "Workshop Coordinator (Placeholder)",
    date: "2025",
    summary: "Interactive interface design and prototyping sprint introducing students to practical UI craft.",
  },
  {
    name: "Agents, Unplugged",
    role: "Session Host & Organiser (Placeholder)",
    date: "2026",
    summary: "Hands-on campus session unpacking AI agents, workflows, and real-world developer tooling.",
  },
  {
    name: "µDawn '26",
    role: "Community Onboarding Lead (Placeholder)",
    date: "2026",
    summary: "Orientation and kickoff initiative welcoming new student members into the µLearn SBC ecosystem.",
  },
];
