import Closing from "@/components/site/Closing";
import Experience from "@/components/site/Experience";
import { experience } from "@/lib/portfolio-data";

export const metadata = { title: "Experience" };

const month = (value) =>
  new Date(value).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });

// Roles added from the admin panel, minus the ones already on the timeline.
async function getExtraExperience() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/experience`, { cache: "no-store" });
    const records = res.ok ? await res.json() : [];
    const known = new Set(experience.map((job) => job.role.toLowerCase()));
    return records
      .filter((r) => !known.has((r.role || "").toLowerCase()))
      .map((r) => ({
        id: r.id,
        role: r.role,
        company: r.company,
        type: r.employmentType || "Full-Time",
        period: `${month(r.startDate)} – ${r.isCurrent || !r.endDate ? "Present" : month(r.endDate)}`,
        points: [r.description].filter(Boolean),
        stack: Array.isArray(r.techStack) ? r.techStack : [],
      }));
  } catch {
    return [];
  }
}

export default async function ExperiencePage() {
  return (
    <main>
      <Experience heading="h1" extra={await getExtraExperience()} />
      <Closing />
    </main>
  );
}
