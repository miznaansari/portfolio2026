import { existsSync } from "node:fs";
import path from "node:path";
import { projects } from "./portfolio-data";

// Ids of the projects whose generated art exists. The site works without any of it;
// run scripts/generate-images.mjs to add it.
export function projectsWithArt() {
  return projects
    .filter((p) => existsSync(path.join(process.cwd(), "public", p.image)))
    .map((p) => p.id);
}
