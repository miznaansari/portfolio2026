import Closing from "@/components/site/Closing";
import Education from "@/components/site/Education";
import Experience from "@/components/site/Experience";
import Hero from "@/components/site/Hero";
import StackWall from "@/components/site/StackWall";
import Summary from "@/components/site/Summary";
import Projects from "@/components/site/projects/Projects";
import { projectsWithArt } from "@/lib/project-art";
import { getSite } from "@/lib/site-content";

export default async function HomePage() {
  const { home, jobs } = await getSite();
  return (
    <main>
      <Hero firstProject={home[0]?.id} />
      <Summary />
      <Projects projects={home} art={projectsWithArt()} portraits={projectsWithArt("portrait")} />
      <Experience jobs={jobs} />
      <StackWall projects={home} />
      <Education />
      <Closing />
    </main>
  );
}
