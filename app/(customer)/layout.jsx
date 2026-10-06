import { Outfit } from "next/font/google";
import "./globals.css";
import "../../node_modules/react-image-gallery/styles/image-gallery.css";
import BNavbar from "./customer/components/Navbar/BNavbar";
import NextTopLoader from "nextjs-toploader";
import { requireUser } from "@/lib/requireUser";
import ClarityInit from "@/lib/ClarityInit";
import AiChatSpotlight from "@/components/AiChatSpotlight";

/* =========================
   TYPOGRAPHY: OUTFIT
========================= */
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================
   METADATA
========================= */
export const metadata = {
  metadataBase: new URL("https://mizna2026.vercel.app"),

  title: {
    default: "Mohd Mizna Ansari | Full Stack Developer",
    template: "%s | Mohd Mizna Ansari",
  },

  description:
    "Full Stack Developer with experience in Next.js, React, Node.js, Prisma, MySQL, Redis, and BullMQ. Building scalable, production-ready web applications.",
  keywords: [
    "Mohd Mizna Ansari",
    "Full Stack Developer",
    "Next.js",
    "React",
    "Node.js",
    "Prisma",
    "MySQL",
    "BullMQ",
    "Redis",
    "Mau",
    "Uttar Pradesh",
  ],

  applicationName: "Mohd Mizna Ansari Portfolio",
  authors: [{ name: "Mohd Mizna Ansari" }],
  creator: "Mohd Mizna Ansari",

  openGraph: {
    title: "Mohd Mizna Ansari | Full Stack Developer",
    description:
      "Full Stack Developer skilled in Next.js, React, Node.js, Prisma, MySQL, Redis, and BullMQ.",
    url: "https://mizna2026.vercel.app",
    siteName: "Mohd Mizna Ansari Portfolio",
    locale: "en_IN",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },

  other: {
    "geo.region": "IN-UP",
    "geo.placename": "Mau, Uttar Pradesh",
    "geo.position": "25.9416;83.5611",
    ICBM: "25.9416, 83.5611",
  },
};

export const viewport = {
  themeColor: "#3b82f6",
};

/* =========================
   ROOT LAYOUT
========================= */
export default async function RootLayout({ children }) {
  await requireUser();

  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`
          bg-white text-gray-900 min-h-screen antialiased selection:bg-blue-600 selection:text-white
          ${outfit.className}
          ${outfit.variable}
        `}
      >
        <NextTopLoader color="#3b82f6" showSpinner={false} height={3} />
        <BNavbar />
        <ClarityInit />

        <div className="relative w-full min-h-screen">
          {children}
        </div>

        {/* Global Spotlight AI Assistant */}
        <AiChatSpotlight />
      </body>
    </html>
  );
}
