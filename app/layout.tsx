import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import { JsonLdSchema } from "@/components/seo/JsonLdSchema";
import { profileData } from "@/data/profile";
import { SITE_HOME_URL, SITE_URL } from "@/data/site";
import "./globals.css";

const manrope = localFont({
  src: "../public/fonts/manrope-variable.ttf",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${profileData.fullName} | ${profileData.displayTitle}`,
  description: profileData.aiSummary,
  keywords: [
    "Yasir Marwat",
    "Muhammad Yasir",
    "Yasir Muhammad",
    "Muhammad Yasir Marwat",
    "Yasir Marwat Software Engineer",
    "Full-Stack Engineer Peshawar",
    "Backend Developer Peshawar",
    "InflowAPM",
    "Node.js developer portfolio",
    "Next.js full-stack portfolio",
    "TypeScript developer portfolio",
    "PostgreSQL Node.js developer",
    "Redis caching API validation portfolio",
  ],
  authors: [{ name: profileData.fullName, url: SITE_HOME_URL }],
  creator: profileData.fullName,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "profile",
    title: `${profileData.fullName} | ${profileData.displayTitle}`,
    description: profileData.aiSummary,
    siteName: `${profileData.fullName} Portfolio`,
    locale: "en_US",
    firstName: "Yasir",
    lastName: "Marwat",
    username: "yasirmarwat",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profileData.fullName} | ${profileData.displayTitle}`,
    description: profileData.aiSummary,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: "#101512",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${GeistMono.variable}`}
    >
      <head>
        <link rel="canonical" href={SITE_HOME_URL} />
        <meta property="og:url" content={SITE_HOME_URL} />
      </head>
      <body>
        {children}
        <JsonLdSchema />
      </body>
    </html>
  );
}
