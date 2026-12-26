import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { getPublicOrigin } from "@/lib/seo";
import { PwaRuntime } from "@/components/PwaRuntime";
import { AdSenseScript } from "@/components/AdSenseScript";
import "./globals.css";

const FloatingQuickCalculator = dynamic(
  () => import("@/components/FloatingQuickCalculator").then((m) => m.FloatingQuickCalculator),
  { ssr: false }
);

const GlobalCommandSearch = dynamic(
  () => import("@/components/GlobalCommandSearch").then((m) => m.GlobalCommandSearch),
  { ssr: false }
);

const origin = getPublicOrigin();

export const viewport: Viewport = {
  themeColor: "#08111a",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Functivo",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  title: {
    default: "Functivo — Global Calculators, Math Puzzles & Brain Arena",
    template: "%s | Functivo",
  },
  description:
    "Precision financial, scientific, forex, travel, and practical calculators in 12 languages alongside math puzzles and playable Brain Arena games.",
  openGraph: {
    type: "website",
    siteName: "Functivo",
    title: "Functivo — Global Calculators, Math Puzzles & Brain Arena",
    description:
      "Precision financial, scientific, forex, travel, and practical calculators in 12 languages alongside math puzzles and playable Brain Arena games.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Functivo — Global Calculators, Math Puzzles & Brain Arena",
    description:
      "Precision financial, scientific, forex, travel, and practical calculators in 12 languages alongside math puzzles and playable Brain Arena games.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('fx-theme');if(t==='light'){document.documentElement.classList.remove('dark');}else if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-[#08111a] dark:text-slate-100">
        {children}
        <GlobalCommandSearch />
        <FloatingQuickCalculator />
        <PwaRuntime />
        <AdSenseScript />
      </body>
    </html>
  );
}
