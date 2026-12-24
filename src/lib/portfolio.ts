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
  // `width` is set when the file is narrower than 2400px, so it is never stretched past it.
  gallery?: { src: string; caption: string; width?: number }[];
};

export type Achievement = (typeof data.achievements)[number];

export const personal = data.personalInfo;
export const achievements: Achievement[] = data.achievements;
export const skillGroups: { name: string; items: { name: string; project?: string }[] }[] = data.skillGroups;
export const now: string[] = data.now;

const projects = data.projects as Project[];

export type Group = {
  id: string;
  name: string;
  about: string;
  // Colours of the group's row, borrowed from one of its projects.
  theme: Project["theme"];
  works: Project[];
};

const byId = (id: string) => {
  const p = projects.find((x) => x.id === id);
  if (!p) throw new Error(`No project "${id}" in portfolioConfig.json`);
  return p;
};
const group = (id: string, name: string, about: string, lead: string, ids: string[]): Group => ({
  id,
  name,
  about,
  theme: byId(lead).theme,
  works: ids.map(byId),
});

// Every project sits in one group; strongest work first in each.
const GROUPS: Group[] = [
  group("agents", "AI agents", "Assistants that act, and guards that keep them in check", "jarvis", [
    "blackonyx",
    "jarvis",
    "tars",
    "codeguard",
  ]),
  group("health", "Health and nature", "Tools for clinics, forests and flood season", "canopy", [
    "canopy",
    "floodline",
    "audiolens",
    "liv2care",
  ]),
  group("everyday", "Everyday apps", "For your phone, your piano and your next call", "tarjuman-live", [
    "quiet",
    "tarjuman-live",
    "isai",
    "etherwave",
  ]),
  group("business", "Business and web", "Systems and sites for clients, schools and competitions", "client-pricing", [
    "knotos",
    "client-erp",
    "starbell",
    "client-payments",
    "fotocode",
    "client-pricing",
  ]),
];

export const works: Project[] = GROUPS.flatMap((g) => g.works);

export const groups: Group[] = [
  ...GROUPS,
  {
    id: "all",
    name: "All work",
    about: "Every project, one after another",
    theme: { bg: "#f2f4ea", ink: "#071617" },
    works,
  },
];

export function projectByTitle(title: string) {
  return projects.find((p) => p.title === title);
}
