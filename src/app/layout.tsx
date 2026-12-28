import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { AdSenseScript } from "@/components/AdSenseScript";
import { PwaRuntime } from "@/components/PwaRuntime";
import { GlobalCommandSearchLoader } from "@/components/GlobalCommandSearchLoader";
import { FloatingQuickCalculator } from "@/components/FloatingQuickCalculator";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import "./globals.css";

const displayFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Functivo — Precision Calculators, Logic Puzzles & Interactive Math Games",
  description:
    "Fast, private, browser-based calculators for finance, health, science, currency, engineering, and more — paired with classic puzzles and interactive games in 16 languages.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#08111a" },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('fx-theme');if(t==='light'){document.documentElement.classList.remove('dark');}else{document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${displayFont.variable} ${monoFont.variable} ${arabicFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-[#08111a] dark:text-slate-100">
        {children}
        <GlobalCommandSearchLoader />
        <FloatingQuickCalculator />
        <ScrollToTopButton />
        <PwaRuntime />
        <AdSenseScript />
      </body>
    </html>
  );
}
