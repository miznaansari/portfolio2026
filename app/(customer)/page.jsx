import Closing from "@/components/site/Closing";
import Education from "@/components/site/Education";
import Experience from "@/components/site/Experience";
import Hero from "@/components/site/Hero";
import StackWall from "@/components/site/StackWall";
import Summary from "@/components/site/Summary";
import Projects from "@/components/site/projects/Projects";
import { projectsWithArt } from "@/lib/project-art";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Summary />
      <Projects art={projectsWithArt()} portraits={projectsWithArt("portrait")} />
      <Experience />
      <StackWall />
      <Education />
      <Closing />
    </main>
  );
}
