/**
 * Site-wide facts. Anything set to `null` is unknown and renders as a
 * "to confirm" annotation (or is hidden) rather than an invented value.
 */
export const site = {
  name: "Aadit Ajay",
  url: "https://aaditajay.vercel.app",
  email: "aaditajay@gmail.com",
  location: "Kollam, Kerala, India",
  roles: ["Project Manager", "Product Builder", "Strategist"],
  tagline: "Somewhere between technology, people, and getting things done.",
  description:
    "Aadit Ajay — final-year Computer Science student, project manager, product builder and strategist. A personal archive of roles, projects, events and initiatives.",
  /** Put the PDF in /public (e.g. /resume.pdf) and set the path here. */
  resumeUrl: "/Aadit Ajay Resume Pink.pdf" as string | null,
  portraitUrl: "/images/Pfp.webp",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aaditajay", handle: "in/aaditajay" },
    { label: "GitHub", href: "https://github.com/aaditajay", handle: "aaditajay" },
    { label: "Website", href: "https://aaditajay.vercel.app", handle: "aaditajay.vercel.app" },
  ],
};

/**
 * The one placeholder image used everywhere a real photo/screenshot is still
 * missing (projects, events, testimonials). 16:9, cropped from the screenshot
 * in /public. Replace per item by pointing its `image` at a real file.
 */
export const PLACEHOLDER = "/images/placeholder.webp";

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/events", label: "Events" },
  { href: "/contact", label: "Contact" },
];

export const education = [
  {
    institution: "Sree Buddha College of Engineering, Alappuzha",
    degree: "B.Tech — Computer Science & Engineering",
    detail: "APJ Abdul Kalam Technological University",
    years: "2023 – 2027",
  },
  {
    institution: "Sree Buddha Central School, Karunagappally",
    degree: "Higher Secondary — Computer Science stream (CBSE)",
    detail: "95 in Computer Science · School Leader",
    years: "2021 – 2023",
  },
];

/** From the resume. */
export const skills = [
  { group: "Languages", items: ["Python", "JavaScript (ES6+)", "Dart", "C", "HTML5", "CSS3"] },
  { group: "Frameworks", items: ["React", "Next.js", "FastAPI", "Flutter", "Three.js", "Tailwind CSS"] },
  { group: "AI / ML & APIs", items: ["Groq LLM", "XGBoost", "Google Safe Browsing API", "VirusTotal API"] },
  { group: "Cloud & data", items: ["Vercel", "Serverless", "REST API design", "Git & GitHub", "Supabase (PostgreSQL)", "Firebase"] },
  { group: "Project management", items: ["Agile", "Scrum", "Kanban", "Notion", "Google Workspace", "Excel", "Cross-functional leadership"] },
  { group: "Digital marketing", items: ["Social media", "Content strategy", "SEO basics", "Campaign coordination", "Canva", "Figma"] },
];

export const certifications = [
  { name: "Python Development Training", by: "MashupStack" },
  { name: "Artificial Intelligence Training", by: "STEM Robotics" },
  { name: "The Joy of Computing Using Python", by: "NPTEL" },
];
