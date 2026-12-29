import JobList from "@/components/admin/JobList";
import { plain } from "@/lib/plain";
import { prisma } from "@/lib/prisma";
import { currentJob } from "@/lib/site-content";

export const metadata = { title: "Experience" };

export default async function ExperiencePage() {
  const jobs = await prisma.experience.findMany({ orderBy: { startDate: "asc" } });
  return <JobList initial={plain(jobs.map(currentJob))} />;
}
