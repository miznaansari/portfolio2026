import Inbox from "@/components/admin/Inbox";
import { getAdmin } from "@/lib/admin-auth";
import { getMessages } from "@/lib/admin-messages";
import { plain } from "@/lib/plain";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  const messages = await getMessages(await getAdmin());
  return <Inbox initial={plain(messages)} today={new Date().toISOString()} />;
}
