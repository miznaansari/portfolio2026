import { redirect } from "next/navigation";
import SignIn from "@/components/admin/SignIn";
import { getAdmin } from "@/lib/admin-auth";

export const metadata = { title: "Sign in" };

export default async function AdminPage() {
  // A database that is down should still show the form, which then explains itself.
  const admin = await getAdmin().catch(() => null);
  if (admin) redirect("/admin/contact");
  return <SignIn />;
}
