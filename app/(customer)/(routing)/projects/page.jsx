import ProjectIndex from "@/components/site/ProjectIndex";
import { projectsWithArt } from "@/lib/project-art";
import { getSite } from "@/lib/site-content";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const { home, more } = await getSite();
  return (
    <main>
      <ProjectIndex projects={[...home, ...more]} art={projectsWithArt()} />
    </main>
  );
}
