/**
 * The Experience Dossier — source of truth: Aadit's resume (Nov 2026).
 *
 * Roles are grouped by organisation and keep their own dates, because many of
 * them overlap. µLearn Foundation (the NGO + community) and µLearn SBC (the
 * campus community) are separate records. `null` means "not yet confirmed" and
 * renders as a visible TO CONFIRM annotation — never fill it with a guess.
 */

export type Status = "current" | "archived";

export type Role = {
  title: string;
  unit?: string;
  location?: string;
  start: string | null;
  end: string | null; // null + status "current" => "Present"
  status: Status;
  note?: string;
  /** What the role involved, from the resume. */
  points?: string[];
};

export type Organisation = {
  id: string; // anchor id, e.g. /experience#mulearn-sbc
  ref: string; // document id shown on the record
  name: string;
  short: string;
  category: string;
  /** First month of involvement; null = to confirm. */
  since: string | null;
  /** Last month, for organisations Aadit has moved on from. */
  until?: string;
  status: Status;
  description: string;
  involvement: string;
  initiatives?: string[];
  annotation?: string; // handwritten margin note
};

export const organisations: Organisation[] = [
  {
    id: "mulearn-foundation",
    ref: "REC-001",
    name: "µLearn Foundation",
    short: "Non-profit & learning community",
    category: "NGO · Community",
    since: "Aug 2025",
    status: "current",
    description:
      "A non-profit (Section 8) and a community-driven learning ecosystem built around peer learning, proof of work, skill development and access to opportunities.",
    involvement:
      "I work with the Foundation at two levels at once: with the core team at Technopark as a Project Management Intern, and as District Lead for Alappuzha, looking after the campus communities across the district. I started on the digital marketing side, running µLearn's social channels.",
    initiatives: ["Amuse 2026", "Huddle Global 2026", "Mutate '26"],
    annotation: "core team + district, at the same time",
  },
  {
    id: "mulearn-sbc",
    ref: "REC-002",
    name: "µLearn SBC",
    short: "Campus community · Sree Buddha College of Engineering",
    category: "Campus community",
    since: "Jan 2025",
    status: "current",
    description:
      "The µLearn campus community at Sree Buddha College of Engineering, Pattoor, where students learn together, run sessions and build proof of work.",
    involvement:
      "Where it started. I joined the campus team as Co-Lead in January 2025, helped take the campus to 11th in the national rankings, and now lead the execom and the wider student community.",
    initiatives: ["Inside Series", "UI Forge", "Audere '26", "µDawn '26", "Agents, Unplugged"],
    annotation: "where it started",
  },
  {
    id: "ieee-sbce",
    ref: "REC-003",
    name: "IEEE Student Branch",
    short: "Sree Buddha College of Engineering",
    category: "Professional society",
    since: "Feb 2025",
    status: "current",
    description:
      "The IEEE student branch at Sree Buddha College of Engineering, home to technical societies including the Industry Applications Society (IAS).",
    involvement:
      "I began on the membership side, growing engagement across the branch, and now chair the Industry Applications Society, bringing professionals in to connect what we study with how industry actually works.",
  },
  {
    id: "assistrend",
    ref: "REC-004",
    name: "Assistrend AI",
    short: "Technical internship",
    category: "Software / AI",
    since: "Aug 2026",
    until: "Oct 2026",
    status: "archived",
    description: "The team building the Assistrend application.",
    involvement:
      "A hands-on engineering internship. I worked in Python on the backend of the application's systems: APIs, server-side logic and backend functionality, as part of a larger team.",
  },
  {
    id: "purple-movement",
    ref: "REC-005",
    name: "The Purple Movement",
    short: "Student-led initiative, Kerala",
    category: "Reform initiative",
    since: "May 2025",
    until: "Dec 2025",
    status: "archived",
    description: "A student-led reformative initiative from Kerala.",
    involvement:
      "As Strategic Lead I led the strategy for Beyond:80 and contributed to AI + Compassion, a global 24-hour relay. Less about volunteering, more about deciding what to do and how it would come together.",
    initiatives: ["Beyond:80", "AI + Compassion"],
    annotation: "not just volunteering",
  },
];

export const roles: Record<string, Role[]> = {
  "mulearn-foundation": [
    {
      title: "Project Management Intern",
      unit: "Core team",
      location: "Technopark, Trivandrum",
      start: "Feb 2026",
      end: null,
      status: "current",
      points: [
        "Manage 2+ concurrent projects using Agile (Scrum/Kanban), tracking milestones and on-time delivery across 5+ cross-functional teams",
        "Standardised documentation workflows, cutting coordination overhead by ~30% across a 100+ member organisation",
      ],
    },
    {
      title: "District Lead",
      unit: "Alappuzha district",
      start: "Aug 2025",
      end: null,
      status: "current",
      points: [
        "Oversee operations across 5+ campuses, coordinating 25+ campus leads",
        "Keep 100+ execom members aligned through OKRs",
      ],
    },
    {
      title: "Digital Marketing Intern",
      location: "Technopark, Trivandrum",
      start: "Aug 2025",
      end: "Jan 2026",
      status: "archived",
      points: [
        "Managed 5+ social media accounts",
        "Grew @mulearnofficial to 10,000+ followers (40%+ growth) with a data-driven content strategy across Instagram, LinkedIn and X",
      ],
    },
  ],
  "mulearn-sbc": [
    {
      title: "Campus Lead",
      location: "Pattoor, Alappuzha",
      start: "Mar 2026",
      end: null,
      status: "current",
      points: [
        "Lead a 25-member execom and a 100+ strong active student community",
        "Run strategic events and workshops aligned with µLearn's national engagement models",
      ],
    },
    {
      title: "Campus Co-Lead",
      location: "Pattoor, Alappuzha",
      start: "Jan 2025",
      end: "Jan 2026",
      status: "archived",
      points: [
        "Initiated 30+ events in one academic year",
        "Drove the campus to 250,000+ karma points and a national ranking of 11th out of 100+ campuses",
        "Grew active participation 3x",
      ],
    },
  ],
  "ieee-sbce": [
    {
      title: "Chairman",
      unit: "Industry Applications Society (IAS)",
      location: "Pattoor, Alappuzha",
      start: "Mar 2026",
      end: null,
      status: "current",
      points: [
        "Head a 40+ member technical society",
        "Organise industry-oriented workshops and speaker sessions with 10+ professionals",
      ],
    },
    {
      title: "Membership Development Coordinator",
      unit: "Student Branch",
      location: "Pattoor, Alappuzha",
      start: "Feb 2025",
      end: "Feb 2026",
      status: "archived",
      points: [
        "Grew membership engagement by 60% year on year",
        "Coordinated 10+ cross-team events, increasing IEEE campus participation by 45%",
      ],
    },
  ],
  assistrend: [
    {
      title: "Python Development Intern",
      location: "Hybrid, Alappuzha",
      start: "Aug 2026",
      end: "Oct 2026",
      status: "archived",
      points: ["Backend development in Python: API development, server-side logic and backend functionality"],
    },
  ],
  "purple-movement": [
    {
      title: "Strategic Lead",
      location: "Trivandrum, Kerala",
      start: "May 2025",
      end: "Dec 2025",
      status: "archived",
      points: [
        "Led strategy for Beyond:80 (250+ delegates)",
        "Contributed to AI + Compassion, a global 24-hour relay engaging 200+ leaders across 10+ countries",
      ],
    },
  ],
};

/** Outcomes that are verified and attributable (from the resume). */
export const outcomes = [
  { figure: "11th", label: "of 100+ campuses nationally", context: "µLearn SBC, as Campus Co-Lead · 250,000+ karma points" },
  { figure: "10,000+", label: "followers on @mulearnofficial", context: "µLearn Foundation, Digital Marketing Intern · 40%+ growth" },
  { figure: "30+", label: "events in one academic year", context: "µLearn SBC, as Campus Co-Lead · participation up 3x" },
  { figure: "25+", label: "campus leads coordinated", context: "µLearn Foundation, District Lead · 5+ campuses in Alappuzha" },
  { figure: "250+", label: "delegates at Beyond:80", context: "The Purple Movement, Strategic Lead" },
  { figure: "60%", label: "growth in IEEE membership engagement", context: "IEEE SB SBCE, Membership Development Coordinator" },
];
