import { redirect } from "next/navigation";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { plain } from "@/lib/plain";
import { prisma } from "@/lib/prisma";
import { currentProject } from "@/lib/site-content";

export const metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }) {
  const record = await prisma.project.findUnique({ where: { id: (await params).id } });
  if (!record) redirect("/admin/projects");
  return <ProjectEditor key={record.id} project={plain(currentProject(record))} />;
}
