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
    about: "A two-day closed gathering for selected µLearn Foundation interns and interest group leads at Technopark.",
    contribution: "Co-led planning, session pacing and on-ground operations as part of the core coordination team across both days.",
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
      "µLearn Foundation's two-track presence inside Huddle Global: Tech Unplugged, pairing founders with deep-tech mentors, and AI Evolve: Beyond Borders, linking regional AI builders with industry leaders.",
    contribution:
      "Coordinated schedules and stakeholder flow across both tracks, connecting participating founders, mentors, student builders and visiting leaders.",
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
      "µLearn Foundation's annual two-day leadership sprint bringing 100+ campus leads across Kerala together to align on systems, operations and campus strategy.",
    contribution:
      "Handled end-to-end execution across venue logistics, cross-functional teams and two-day run-of-show delivery.",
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
    role: "Core Coordinator",
    about:
      "An HR Evolve conclave bringing HR professionals and business leaders together around the future of work, talent and applied AI.",
    contribution:
      "Served as Core Coordinator, overseeing end-to-end event operations and leading a dedicated digital team covering social media, the event website, digital promotions, on-screen visual content and print creatives.",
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
    about: "A flagship gathering under The Purple Movement that convened 250+ delegates in Trivandrum.",
    contribution: "Defined the event strategy and programme structure for the 250+ delegate gathering as the movement's Strategic Lead.",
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
    about: "A 24-hour online global relay on human-centred AI engaging 200+ speakers and leaders across 10+ countries.",
    contribution: "Supported relay planning and coordination during my term as Strategic Lead at The Purple Movement.",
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
      "A campus session series bringing engineers and practitioners from companies like Amazon and UST to SBCE for candid conversations about industry work.",
    contribution:
      "Managed speaker outreach, student registration funnels (145 signups and 70+ attendees for Inside Amazon) and on-campus session hosting.",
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
    summary: "Campus flagship centred on student project showcases, peer feedback and hands-on challenges.",
  },
  {
    name: "UI Forge",
    role: "Workshop Coordinator (Placeholder)",
    date: "2025",
    summary: "Hands-on interface design and prototyping sprint introducing students to practical UI workflows.",
  },
  {
    name: "Agents, Unplugged",
    role: "Session Host & Organiser (Placeholder)",
    date: "2026",
    summary: "Applied campus workshop breaking down AI agent design, tool workflows and developer stacks.",
  },
  {
    name: "µDawn '26",
    role: "Community Onboarding Lead (Placeholder)",
    date: "2026",
    summary: "Onboarding kickoff introducing incoming students to µLearn SBC teams and project tracks.",
  },
];
