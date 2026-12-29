import Closing from "@/components/site/Closing";
import Experience from "@/components/site/Experience";
import { getSite } from "@/lib/site-content";

export const metadata = { title: "Experience" };

export default async function ExperiencePage() {
  const { jobs } = await getSite();
  return (
    <main>
      <Experience heading="h1" jobs={jobs} />
      <Closing />
    </main>
  );
}
