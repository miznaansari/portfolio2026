import { JetBrains_Mono, Sora } from "next/font/google";
import "./globals.css";
import BNavbar from "./customer/components/Navbar/BNavbar";
import NextTopLoader from "nextjs-toploader";
import { requireUser } from "@/lib/requireUser";
import ClarityInit from "@/lib/ClarityInit";
import AiChatSpotlight from "@/components/AiChatSpotlight";
import SmoothScroll from "@/components/motion/SmoothScroll";
import CoreObject from "@/components/site/CoreObject";
import CursorGlow from "@/components/site/CursorGlow";
import Footer from "@/components/site/Footer";

/* =========================
   TYPOGRAPHY
   latin-ext carries the rupee sign.
========================= */
const sora = Sora({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sora",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains",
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
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

/* =========================
   ROOT LAYOUT
========================= */
// Runs before the first paint. Waiting for the app to load would let the visitor scroll a
// page that then jumps. The query is the one ScrollTrigger uses to spot a touch screen.
const MARK_TOUCH = `if(matchMedia("(hover: none), (pointer: coarse)").matches)document.documentElement.dataset.scroll="native"`;

export default async function RootLayout({ children }) {
  await requireUser();

  return (
    <html lang="en" className={`dark ${sora.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-ink text-fg antialiased">
        <script dangerouslySetInnerHTML={{ __html: MARK_TOUCH }} />
        <NextTopLoader color="#a855f7" showSpinner={false} height={2} shadow={false} />
        <CoreObject />
        <CursorGlow />
        <BNavbar />
        <ClarityInit />

        <SmoothScroll>
          {children}
          <Footer />
        </SmoothScroll>

        {/* Global Spotlight AI Assistant */}
        <AiChatSpotlight />
      </body>
    </html>
  );
}
