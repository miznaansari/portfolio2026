import { redirect } from "next/navigation";
import JobEditor from "@/components/admin/JobEditor";
import { plain } from "@/lib/plain";
import { prisma } from "@/lib/prisma";
import { currentJob } from "@/lib/site-content";

export const metadata = { title: "Edit role" };

export default async function EditJobPage({ params }) {
  const record = await prisma.experience.findUnique({ where: { id: (await params).id } });
  if (!record) redirect("/admin/experience");
  return <JobEditor key={record.id} job={plain(currentJob(record))} />;
}
