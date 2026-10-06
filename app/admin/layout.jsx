import { Outfit } from "next/font/google";
import "./globals.css";
import "../../node_modules/react-image-gallery/styles/image-gallery.css";
import BNavbar from "./customer/components/Navbar/BNavbar";
import NextTopLoader from "nextjs-toploader";
import { requireAdmin } from "@/lib/requireAdmin";

/* =========================
   FONTS: OUTFIT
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
  title: {
    default: "Admin Console | Mohd Mizna Ansari",
    template: "%s | Admin Console",
  },
  description: "Administrative control center for managing portfolio projects, experiences, and client communications.",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport = {
  themeColor: "#3b82f6",
};

/* =========================
   ADMIN ROOT LAYOUT
========================= */
export default async function AdminLayout({ children }) {
  await requireAdmin();

  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`
          bg-gray-50 text-gray-900 min-h-screen antialiased selection:bg-blue-600 selection:text-white
          ${outfit.className}
          ${outfit.variable}
        `}
      >
        <NextTopLoader color="#3b82f6" showSpinner={false} height={3} />
        <BNavbar />
        <div className="relative w-full min-h-[calc(100vh-80px)]">
          {children}
        </div>
      </body>
    </html>
  );
}
