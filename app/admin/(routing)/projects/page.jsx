import ProjectList from "@/components/admin/ProjectList";
import { plain } from "@/lib/plain";
import { prisma } from "@/lib/prisma";
import { currentProject } from "@/lib/site-content";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const records = await prisma.project.findMany({ orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }] });
  const projects = records.map(currentProject);
  // Same order as the site: home page projects from newest to oldest, then the added ones.
  const home = projects.filter((p) => p.art).sort((a, b) => b.completedAt - a.completedAt);
  return <ProjectList initial={plain([...home, ...projects.filter((p) => !p.art)])} />;
}
