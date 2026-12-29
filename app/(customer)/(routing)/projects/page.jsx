import ProjectIndex from "@/components/site/ProjectIndex";
import { projectsWithArt } from "@/lib/project-art";

export const metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <main>
      <ProjectIndex art={projectsWithArt()} />
    </main>
  );
}
