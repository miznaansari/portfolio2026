import { prisma } from "./prisma";

// The demo login is public, and these are real people's details.
const masked = (message) => ({
  ...message,
  name: `${message.name.trim().charAt(0)}•••`,
  email: "",
  phone: "",
  subject: "",
  message: "",
  hidden: true,
});

export async function getMessages(admin) {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return admin.canEdit ? messages : messages.map(masked);
}
