import { JetBrains_Mono, Sora } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";

const sora = Sora({ subsets: ["latin", "latin-ext"], variable: "--font-sora", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-jetbrains", display: "swap" });

export const metadata = {
  title: { default: "Admin | Mohd Mizna Ansari", template: "%s | Admin" },
  description: "Manage the projects, experience and messages of this portfolio.",
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#0a0a0a", colorScheme: "dark" };

export default function AdminLayout({ children }) {
  return (
    <html lang="en" className={`dark ${sora.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-ink text-fg antialiased">
        <NextTopLoader color="#a855f7" showSpinner={false} height={2} shadow={false} />
        {children}
      </body>
    </html>
  );
}
