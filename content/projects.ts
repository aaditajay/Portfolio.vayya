/**
 * Projects — source of truth: Aadit's resume (Nov 2026).
 * `null` links are hidden (never invent a URL).
 * Images are 16:9. Anything under /images/placeholders/ is a labelled
 * placeholder — swap in a real 16:9 screenshot (e.g. /images/projects/<slug>.jpg).
 */
export type Project = {
  slug: string;
  number: string;
  name: string;
  kicker: string;
  category: string;
  intro: string;
  problem: string;
  what: string;
  contribution: string | null; // null = to confirm
  stack: string[];
  highlights?: { figure: string; label: string }[];
  image: string | null;
  github: string | null;
  live: string | null;
  pending?: string[];
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "dark-netra",
    number: "01",
    name: "Dark Netra",
    kicker: "Malicious URL detection",
    category: "Security · Machine learning",
    intro: "Scans suspicious links before you click them, combining machine learning with live threat intelligence.",
    problem:
      "Phishing URLs look ordinary at a glance, and most people have no fast way to inspect a link beyond trusting a hunch.",
    what:
      "A FastAPI service that extracts 20+ structural URL and HTML signals (subdomains, redirects, JavaScript behaviour and phishing patterns), classifies links into Safe, Suspicious or Malicious via XGBoost, and scores them alongside Google Safe Browsing and VirusTotal.",
    contribution: "Architected the multi-layer feature pipeline, trained the XGBoost classifier and built the hybrid scoring API.",
    stack: ["Python", "FastAPI", "XGBoost", "Google Safe Browsing API", "VirusTotal API"],
    highlights: [
      { figure: "90%", label: "detection accuracy" },
      { figure: "20+", label: "URL & HTML features" },
      { figure: "3", label: "classes: safe, suspicious, malicious" },
    ],
    image: "/images/projects/dark netra.webp",
    github: null,
    live: "https://dark-netra.vercel.app",
    featured: true,
  },
  {
    slug: "njan-aara",
    number: "02",
    name: "Njan Aara",
    kicker: "“Who am I?” in Malayalam",
    category: "Career discovery · AI",
    intro: "A fast, lightweight career exploration app built for students still narrowing down where they fit.",
    problem:
      "Students are pushed to pick a path long before anyone shows them what day-to-day work across different domains involves.",
    what:
      "A six-step guided flow mapping strengths across 10+ career domains using Groq, deployed serverlessly on Vercel with sub-2-second loads and zero backend infrastructure cost.",
    contribution: "Scoped, designed and shipped the complete JavaScript application, Groq prompt logic and Vercel deployment.",
    stack: ["JavaScript", "Groq", "Vercel"],
    highlights: [
      { figure: "6", label: "steps" },
      { figure: "10+", label: "career domains" },
      { figure: "<2s", label: "load time" },
    ],
    image: "/images/projects/njan aara.webp",
    github: null,
    live: "https://njan-aara.vercel.app",
  },
  {
    slug: "the-pursuit-of-hiring",
    number: "03",
    name: "The Pursuit of Hiring",
    kicker: "AI mock interviews",
    category: "Hiring · AI",
    intro: "Reads your actual resume and runs an adaptive mock interview tailored to your target level.",
    problem:
      "Standard interview prep is generic, while real interviews test the specific claims on your resume with little structured feedback afterward.",
    what:
      "Parses uploaded resumes with PyMuPDF, generates role-specific questions with Groq across 3 difficulty levels and scores responses against 5+ parameters. Built with a React frontend and a FastAPI backend on Railway.",
    contribution: "Built the React UI, PyMuPDF resume parser, FastAPI backend and adaptive interview evaluation flow.",
    stack: ["React", "FastAPI", "Groq", "PyMuPDF", "Railway"],
    highlights: [
      { figure: "5+", label: "evaluation parameters" },
      { figure: "3", label: "difficulty levels" },
    ],
    image: "/images/projects/pursuit of hiring.webp",
    github: null,
    live: "https://pursuitofhiring.vercel.app",
    featured: true,
  },
  {
    slug: "being-basheer",
    number: "04",
    name: "Being Basheer",
    kicker: "AI poetry, in three languages",
    category: "Language · Creative AI",
    intro: "Writes original verse in English, Malayalam and Hindi, shaped for regional voice rather than translated English.",
    problem:
      "Creative AI tools default to English cadence and lose the rhythm and idiom native to Malayalam and Hindi writing.",
    what:
      "A Next.js web app generating trilingual poetry with Groq, secured with Supabase OTP sign-in, PostgreSQL row-level security and a real-time public poem wall.",
    contribution: "Engineered the Next.js frontend, Groq generation prompts, Supabase OTP auth flow and PostgreSQL data layer.",
    stack: ["Next.js", "Groq", "Supabase", "PostgreSQL"],
    highlights: [{ figure: "3", label: "languages: English, Malayalam, Hindi" }],
    image: "/images/projects/being basheer.webp",
    github: "https://github.com/aaditajay/being-basheer",
    live: null,
    featured: true,
  },
  {
    slug: "zindasic",
    number: "05",
    name: "Zindasic",
    kicker: "Favorites’ Favorites: one song per person",
    category: "Mobile · Flutter",
    intro:
      "An offline Flutter music player made for friends, pairing each person with one chosen song and a custom tribute card.",
    problem:
      "Streaming platforms revolve around algorithmic feeds when sometimes you just want a finite, shared shelf of songs tied to real people.",
    what:
      "Zindasic: Favorites' Favorites maps one track to each friend inside an offline Android player built with Flutter, featuring dynamic queues and 10+ custom UI card components.",
    contribution: "Designed the mobile interface and built the Flutter player, custom friend card views and offline queue logic.",
    stack: ["Flutter", "Dart", "Android"],
    highlights: [
      { figure: "1", label: "song per person" },
      { figure: "10+", label: "custom UI components" },
      { figure: "0", label: "algorithms, 100% personal" },
    ],
    image: "/images/projects/zindasic.webp",
    github: "https://github.com/aaditajay/zindasic",
    live: null,
  },
];

export type Experiment = {
  slug: string;
  image: string;
  name: string;
  note: string;
  stack: string[];
  status: string;
};

/** Concepts and prototypes — never presented as finished products. */
export const experiments: Experiment[] = [];
