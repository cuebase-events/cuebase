import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Caveat, Geist, Geist_Mono, Playfair_Display, Space_Grotesk } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-event-serif",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-event-display",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-crayon-hand",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://cuebase.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Cuebase — The Infrastructure Behind Great Events",
    template: "%s | Cuebase",
  },

  description:
    "Cuebase is an all-in-one event management platform built to power events from start to finish. Manage registrations, ticketing, payments, attendees, check-ins, volunteers, and event operations in one place.",

  applicationName: "Cuebase",

  keywords: [
    "Cuebase",
    "event management platform",
    "event management software",
    "event management system",
    "event infrastructure",
    "event ticketing platform",
    "online event registration",
    "attendee management",
    "event operations",
    "QR code check-in",
    "volunteer management",
    "event platform",
    "event PaaS",
    "event technology",
  ],

  authors: [{ name: "Cuebase" }],
  creator: "Cuebase",
  publisher: "Cuebase",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Cuebase",
    title: "Cuebase — The Infrastructure Behind Great Events",
    description:
      "Everything you need to create, manage, and operate events. From registration and ticketing to payments, attendees, and on-ground operations.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Cuebase — The Infrastructure Behind Great Events",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Cuebase — The Infrastructure Behind Great Events",
    description:
      "The infrastructure behind great events. Create, manage, and operate events with Cuebase.",
    images: ["/opengraph-image"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "technology",

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F5" },
    { media: "(prefers-color-scheme: dark)", color: "#111115" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} ${spaceGrotesk.variable} ${caveat.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground antialiased">
        <Providers>
          <Suspense fallback={<div className="h-20" />}>
            <Navbar />
          </Suspense>
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}