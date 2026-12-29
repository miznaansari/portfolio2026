import { projects, skills } from "@/lib/portfolio-data";

// Names already used on the site, suggested while typing so spellings stay the same.
export const TECH = [
  ...new Set([...skills.flatMap((group) => group.items.map((item) => item.name)), ...projects.flatMap((p) => p.stack)]),
];
