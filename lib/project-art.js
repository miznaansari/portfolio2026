import { existsSync } from "node:fs";
import path from "node:path";
import { projects } from "./portfolio-data";

// Ids of the projects whose generated art exists: "image" is 16:9, "portrait" is 3:4. The site works without any of it;
// run scripts/generate-images.mjs to add it.
export function projectsWithArt(kind = "image") {
  return projects
    .filter((p) => existsSync(path.join(process.cwd(), "public", p[kind])))
    .map((p) => p.id);
}
