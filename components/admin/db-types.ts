export type HighlightPair = { figure: string; label: string };

export type ProjectRow = {
  id: string;
  slug: string;
  number: string;
  name: string;
  kicker: string;
  category: string;
  intro: string;
  problem: string;
  what: string;
  contribution: string | null;
  stack: string[];
  highlights: HighlightPair[] | null;
  image: string | null;
  github: string | null;
  live: string | null;
  pending: string[] | null;
  featured: boolean;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};

export type ExperimentRow = {
  id: string;
  slug: string;
  image: string;
  name: string;
  note: string;
  stack: string[];
  status: string;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};

export type EventRow = {
  id: string;
  slug: string;
  group_label: string | null;
  title: string;
  subtitle: string | null;
  date_label: string | null;
  location: string | null;
  organisation: string;
  role: string | null;
  about: string;
  contribution: string | null;
  facts: HighlightPair[] | null;
  image: string | null;
  featured: boolean;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};

export type OrganisationRow = {
  id: string;
  slug: string;
  ref: string;
  name: string;
  short: string;
  category: string;
  since: string | null;
  until: string | null;
  status: "current" | "archived";
  description: string;
  involvement: string;
  initiatives: string[] | null;
  annotation: string | null;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};

export type RoleRow = {
  id: string;
  organisation_id: string;
  title: string;
  unit: string | null;
  location: string | null;
  start_label: string | null;
  end_label: string | null;
  status: "current" | "archived";
  note: string | null;
  points: string[] | null;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};

export type OutcomeRow = {
  id: string;
  figure: string;
  label: string;
  context: string;
  sort_order: number;
  is_visible: boolean;
  updated_at: string;
};

export type EducationRow = {
  id: string;
  institution: string;
  degree: string;
  detail: string;
  years: string;
  sort_order: number;
  is_visible: boolean;
  updated_at: string;
};

export type SkillGroupRow = {
  id: string;
  group_name: string;
  items: string[];
  sort_order: number;
  is_visible: boolean;
  updated_at: string;
};

export type CertificationRow = {
  id: string;
  name: string;
  issuer: string;
  sort_order: number;
  is_visible: boolean;
  updated_at: string;
};

export type TestimonialRow = {
  id: string;
  quote: string;
  name: string;
  designation: string;
  organisation: string;
  context: string;
  photo: string | null;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};

export type TestimonialSlotRow = {
  id: string;
  label: string;
  sort_order: number;
  is_visible: boolean;
  updated_at: string;
};

export type InitiativeRow = {
  id: string;
  name: string;
  role: string;
  date_label: string;
  summary: string;
  sort_order: number;
  is_visible: boolean;
  needs_review: boolean;
  updated_at: string;
};
