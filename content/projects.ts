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
    intro: "A tool that looks at a link and tells you whether it's safe to open.",
    problem:
      "Phishing and malware links look ordinary until it's too late, and most people have no quick way to check a URL before clicking it.",
    what:
      "A hybrid detection system. An XGBoost classifier sorts URLs into Safe, Suspicious or Malicious, using a multi-layer pipeline that extracts 20+ URL and HTML features: subdomains, redirects, JavaScript activity, phishing keywords. A weighted scoring engine then combines the model with two threat-intelligence feeds, Google Safe Browsing and VirusTotal.",
    contribution: "Designed and engineered it: the feature pipeline, the classifier and the hybrid scoring engine.",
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
    intro: "A career discovery app for people still working out where they fit.",
    problem:
      "Students are asked to pick a direction long before they understand what different roles actually involve.",
    what:
      "A six-step discovery flow across 10+ domains, powered by Groq. Deployed on Vercel with sub-2-second loads and no backend infrastructure cost.",
    contribution: "Created it end to end.",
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
    intro: "A mock interview platform that reads your resume and interviews you on it.",
    problem:
      "Interview practice is usually generic. Real interviews are about your resume and the level you're applying at, and feedback is rare.",
    what:
      "Upload a resume and it's parsed with PyMuPDF; Groq then generates adaptive questions from it. Answers are evaluated across 5+ parameters with performance feedback, at three difficulty levels. React front end, FastAPI back end on Railway.",
    contribution: "Developed the platform: front end, API and the interview logic.",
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
    intro: "A poetry platform inspired by Malayalam literary expression.",
    problem:
      "Most creative AI tools start from English. Malayalam and Hindi have their own rhythm, idiom and literary voice.",
    what:
      "A Next.js platform that writes poems in English, Malayalam and Hindi with Groq. Sign-in is Supabase OTP, poems land on a real-time public wall, and storage is PostgreSQL with row-level security.",
    contribution: "Built it: generation, auth, the live poem wall and the data layer.",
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
    kicker: "Favorites’ Favorites — one song per person",
    category: "Mobile · Flutter",
    intro:
      "A personalized offline Flutter music player built for my friends — a collection of favorite songs from favorite people, where each person gets one song and a custom tribute card.",
    problem:
      "Streaming apps are built around algorithms and recommendations. I wanted something personal for my closest friends: no algorithms, just people, memories, and the one song that captures who they are.",
    what:
      "Zinda-sic: Favorites' Favorites gives each friend one song that feels like home and tells a story. I designed the entire UI in Flutter and crafted custom song cards for every person in the collection, turning each track into a small tribute with dynamic queues and offline playback.",
    contribution: "Designed and built the entire Flutter app, custom UI system, and individualized song cards.",
    stack: ["Flutter", "Dart", "Android"],
    highlights: [
      { figure: "1", label: "song per person" },
      { figure: "10+", label: "custom UI components" },
      { figure: "0", label: "algorithms — 100% personal" },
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
