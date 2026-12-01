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
      "A Section 8 non-profit and peer-learning network connecting students across Kerala with industry mentorship, skills and proof-of-work opportunities.",
    involvement:
      "Moved from managing national social channels into district-wide chapter governance and core-team project delivery at Technopark.",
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
      "The student µLearn chapter at Sree Buddha College of Engineering, Pattoor, built around peer-led workshops and shipped student projects.",
    involvement:
      "Stepped up from co-building the chapter's event engine in year one to leading the 25-member executive committee.",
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
      "The student IEEE branch at Sree Buddha College of Engineering, encompassing technical chapters including the Industry Applications Society (IAS).",
    involvement:
      "Started by turning around member engagement across the branch before moving on to chair the Industry Applications Society.",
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
    description: "Product engineering team building the Assistrend software platform.",
    involvement:
      "Embedded on the backend team during a three-month technical internship to ship core Python services.",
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
    description: "A student-led initiative in Kerala focused on youth leadership and cross-community collaboration.",
    involvement:
      "Focused on programme architecture and operational decisions rather than day-of execution support.",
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
        "Own delivery schedules for 2+ concurrent initiatives using Scrum and Kanban, coordinating milestones across 5+ cross-functional teams",
        "Standardised handoff and documentation workflows, cutting coordination overhead by ~30% across a 100+ member organisation",
      ],
    },
    {
      title: "District Lead",
      unit: "Alappuzha district",
      start: "Aug 2025",
      end: null,
      status: "current",
      points: [
        "Run chapter operations across 5+ colleges in Alappuzha, mentoring and aligning 25+ campus leads",
        "Set quarterly OKRs and review cadence to keep 100+ execom members shipping on schedule",
      ],
    },
    {
      title: "Digital Marketing Intern",
      location: "Technopark, Trivandrum",
      start: "Aug 2025",
      end: "Jan 2026",
      status: "archived",
      points: [
        "Planned publishing calendars and campaign rollouts across 5+ official Foundation accounts",
        "Grew @mulearnofficial to 10,000+ followers (40%+ growth) across Instagram, LinkedIn and X using performance-led content planning",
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
        "Direct a 25-member executive committee supporting a 100+ active student community",
        "Design recurring campus programmes and technical workshops mapped to µLearn's national tracks",
      ],
    },
    {
      title: "Campus Co-Lead",
      location: "Pattoor, Alappuzha",
      start: "Jan 2025",
      end: "Jan 2026",
      status: "archived",
      points: [
        "Built and ran a 30+ event annual calendar, tripling active student participation (3x)",
        "Lifted campus output past 250,000+ karma points, reaching 11th place out of 100+ campuses nationally",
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
        "Lead a 40+ member technical society, owning programme planning and speaker partnerships",
        "Organise applied engineering sessions and workshops with 10+ industry professionals",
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
        "Drove a 60% year-on-year rise in membership engagement through structured onboarding and follow-ups",
        "Coordinated 10+ cross-team branch events, increasing IEEE campus participation by 45%",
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
      points: ["Built and maintained Python backend APIs, server-side request workflows and core application services within the engineering team"],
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
        "Shaped programme strategy and execution plans for Beyond:80, convening 250+ delegates",
        "Supported coordination on AI + Compassion, a 24-hour global relay connecting 200+ leaders across 10+ countries",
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
