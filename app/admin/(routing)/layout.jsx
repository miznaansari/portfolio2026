import { redirect } from "next/navigation";
import { ConsoleProvider } from "@/components/admin/Console";
import { getAdmin } from "@/lib/admin-auth";
import { plain } from "@/lib/plain";
import { prisma } from "@/lib/prisma";
import Navbar from "../customer/components/Navbar/Navbar";

export default async function ConsoleLayout({ children }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin");

  const recent = await prisma.contactMessage.findMany({
    select: { id: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <ConsoleProvider admin={{ name: admin.name, email: admin.email, canEdit: admin.canEdit }}>
      <Navbar recent={plain(recent)} />
      <main className="gutter pb-32 pt-24 wide:pb-24 wide:pt-32">{children}</main>
    </ConsoleProvider>
  );
}
