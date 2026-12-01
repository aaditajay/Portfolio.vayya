/**
 * The single shape of all editable portfolio content.
 *
 * - CMS_SOURCE=files    → built from content/*.ts   (lib/cms/files-source.ts)
 * - CMS_SOURCE=supabase → the live release snapshot (public.build_snapshot() in
 *                          supabase/migrations/0001_cms_schema.sql + 0003_complete_editability.sql)
 *
 * Pages and components must receive content from getSiteContent(), never by
 * importing content/*.ts directly. See docs/cms/03-cms-architecture.md.
 */
import type { Organisation, Role } from "@/content/experience";
import type { Project, Experiment } from "@/content/projects";
import type { Event, CampusInitiative } from "@/content/events";
import type { Testimonial } from "@/content/testimonials";

export type { Organisation, Role, Project, Experiment, Event, CampusInitiative, Testimonial };

export type UiCopy = {
  navMenuLabel: string;
  navCloseLabel: string;
  skipToContent: string;
  navFootNote: string;
  heroResumeLabel: string;
  heroResumePendingTitle: string;
  xpPresent: string;
  xpCurrent: string;
  xpPast: string;
  xpTbd: string;
  dossierColNo: string;
  dossierColOrg: string;
  dossierColCategory: string;
  dossierColRoles: string;
  dossierColSince: string;
  dossierColStatus: string;
  dossierRoleSingular: string;
  dossierRolePlural: string;
  dossierFileSummary: string;
  dossierInvolvement: string;
  dossierPositionsHeld: string;
  dossierInitiatives: string;
  dossierStartDate: string;
  dossierEndDate: string;
  statusCurrent: string;
  statusArchived: string;
  statusOngoing: string;
  projectProblemLabel: string;
  projectWhatLabel: string;
  projectPartLabel: string;
  projectContributionPending: string;
  projectStackPending: string;
  projectGithubLabel: string;
  projectGithubPending: string;
  projectLiveLabel: string;
  projectLivePending: string;
  projectPendingPrefix: string;
  projectConceptsLabel: string;
  projectModalCta: string;
  eventDateLabel: string;
  eventRoleLabel: string;
  eventLocationLabel: string;
  eventContributionLabel: string;
  eventRolePending: string;
  eventContributionPending: string;
  eventModalCta: string;
  testimonialEmptySlot: string;
  testimonialAwaitingPrefix: string;
  contactBasedInPrefix: string;
  contactCopyLabel: string;
  contactCopiedLabel: string;
  notFoundEyebrow: string;
  notFoundTitle: string;
  notFoundCta: string;
};

export type SiteSettings = {
  name: string;
  url: string;
  email: string;
  location: string;
  roles: string[];
  tagline: string;
  description: string;
  resumeUrl: string | null;
  portraitUrl: string;
  portraitAlt?: string;
  heroImage?: string;
  heroImageAlt?: string;
  heroWordmark?: string;
  logoUrl?: string;
  footerCopyright?: string;
  seoTitle?: string;
  seoTitleTemplate?: string;
  closingEyebrow?: string;
  closingLine?: string;
  closingAsk?: string;
  roleOrder?: string[];
  uiCopy?: UiCopy;
  socials: { label: string; href: string; handle: string }[];
};

export type HomeSection = {
  key: "intro" | "experience" | "projects" | "events" | "testimonials" | "closing" | string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  itemLimit: number | null;
  isVisible: boolean;
};

export type PageCopyEntry = {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  lede: string;
  closingLine: string | null;
  extra: Record<string, unknown>;
};

export type NavItem = { href: string; label: string };
export type Education = { institution: string; degree: string; detail: string; years: string };
export type SkillGroup = { group: string; items: string[] };
export type Certification = { name: string; by: string };
export type Outcome = { figure: string; label: string; context: string };

export type SiteContent = {
  site: SiteSettings;
  placeholder: string;
  nav: NavItem[];
  homeSections?: HomeSection[];
  pages?: Record<string, PageCopyEntry>;
  education: Education[];
  skills: SkillGroup[];
  certifications: Certification[];
  organisations: Organisation[];
  roles: Record<string, Role[]>;
  outcomes: Outcome[];
  projects: Project[];
  experiments: Experiment[];
  events: Event[];
  moreInitiatives: CampusInitiative[];
  testimonials: Testimonial[];
  testimonialSlots: string[];
};
