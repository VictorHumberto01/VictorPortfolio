import { Geist, Geist_Mono, Geist_Pixel, Doto } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LanguageProvider } from "@/context/LanguageContext";

// Geist Sans is only used by the archived v1–v3 pages.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "latin-ext"] });
const geistPixel = Geist_Pixel({ variable: "--font-geist-pixel", subsets: ["latin", "latin-ext"], adjustFontFallback: false });
const doto = Doto({ variable: "--font-doto", subsets: ["latin", "latin-ext"] });

export const metadata = {
  title: "Victor Humberto",
  description:
    "Victor Humberto — mobile and full-stack developer (Swift, SwiftUI, Kotlin Multiplatform) in Belo Horizonte, Brazil.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0d0d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${geistPixel.variable} ${doto.variable} antialiased`}>
        <LanguageProvider>{children}</LanguageProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
