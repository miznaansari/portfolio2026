import { Geist, Geist_Mono } from "next/font/google";
import { Inter } from "next/font/google";
import "./globals.css";
import "../../node_modules/react-image-gallery/styles/image-gallery.css";
import BNavbar from "./customer/components/Navbar/BNavbar";
import { Poppins } from "next/font/google";
import NextTopLoader from "nextjs-toploader";

import { requireUser } from "@/lib/requireUser";
import ClarityInit from "@/lib/ClarityInit";
import { requireAdmin } from "@/lib/requireAdmin";

/* =========================
   FONTS
========================= */

// ✅ PRIMARY UI FONT
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// ✅ OPTIONAL (if used anywhere)
const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

/* =========================
   METADATA
========================= */
export const metadata = {
  metadataBase: new URL("https://your-domain.com"),

  title: {
    default: "Mohd Mizna Ansari | Portfolio",
    template: "%s | Mohd Mizna Ansari",
  },

  description:
    "I started with HTML, then grew through PHP, Laravel, React, MERN, and now Next.js. I keep learning new technologies every day and building better products with each step.",
  keywords: [
    "Mohd Mizna Ansari",
    "portfolio",
    "web developer",
    "full stack developer",
    "HTML",
    "PHP",
    "Laravel",
    "React",
    "MERN",
    "Next.js",
  ],

  applicationName: "Mohd Mizna Ansari Portfolio",

  authors: [{ name: "Mohd Mizna Ansari" }],
  creator: "Mohd Mizna Ansari",

  openGraph: {
    title: "Mohd Mizna Ansari | Portfolio",
    description:
      "Journey: HTML, PHP, Laravel, React, MERN, and Next.js. Building modern products while learning continuously.",
    url: "https://your-domain.com",
    siteName: "Mohd Mizna Ansari Portfolio",
    locale: "en_IN",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },

  // 🌍 GEO TAGS
  other: {
    "geo.region": "IN",
    "geo.placename": "Basti, Uttar Pradesh",
    "geo.position": "26.8138;82.7638",
    ICBM: "26.8138, 82.7638",
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0f" },
  ],
};
/* =========================
   ROOT LAYOUT
========================= */

export default async function RootLayout({ children }) {

  const isLoggedIn = await requireAdmin();
  console.log('isLoggedInisLoggedIn', isLoggedIn)
  return (
    <html lang="en" className="mobile_mode light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var saved = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var theme = (saved === 'dark' || saved === 'light') ? saved : (prefersDark ? 'dark' : 'light');
                  var root = document.documentElement;
                  root.classList.remove('light', 'dark');
                  root.classList.add(theme);
                  root.setAttribute('data-theme', theme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`
          bg-[#f8fafc] text-gray-900
          dark:bg-gradient-to-br dark:from-black dark:via-zinc-900 dark:to-zinc-800 dark:text-white
          transition-colors duration-300
          ${poppins.className}
          ${inter.className}
          ${geistSans.variable}
          ${geistMono.variable}
          antialiased 
        `}
      >
        <BNavbar />
          <ClarityInit />
            <NextTopLoader showSpinner={false} />
            <div className="">
              {children}</div>

      </body>
    </html>
  );
}
