import data from "@/data/portfolioConfig.json";

export type Project = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  status: string;
  badge: string;
  techStack: string[];
  features: string[];
  githubUrl: string;
  // Demos and further repos, shown next to the code link.
  links?: { label: string; href: string }[];
  // Attribution or disclaimers, shown under the links.
  credits?: string;
  stats?: string[];
  image?: string;
  imageAlt?: string;
  // Ground and text colour of the project page, taken from the cover.
  theme: { bg: string; ink: string };
  // Extra screens shown on the project page, under the description.
  gallery?: { src: string; caption: string }[];
};

export type Achievement = (typeof data.achievements)[number];

export const personal = data.personalInfo;
export const achievements: Achievement[] = data.achievements;
export const skillGroups: { name: string; items: { name: string; project?: string }[] }[] = data.skillGroups;
export const now: string[] = data.now;

const projects = data.projects as Project[];

// Gallery order: strongest work first, client covers spread out between the rest.
const WORK_ORDER = [
  "blackonyx",
  "quiet",
  "canopy",
  "floodline",
  "tarjuman-live",
  "jarvis",
  "knotos",
  "client-erp",
  "tars",
  "liv2care",
  "isai",
  "codeguard",
  "audiolens",
  "client-payments",
  "etherwave",
  "starbell",
  "client-pricing",
  "fotocode",
];

export const works: Project[] = WORK_ORDER.map((id) => projects.find((p) => p.id === id)).filter(
  (p): p is Project => Boolean(p)
);

export function projectByTitle(title: string) {
  return projects.find((p) => p.title === title);
}
