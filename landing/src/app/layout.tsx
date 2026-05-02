import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://storagegenius.app";
const DESCRIPTION =
  "Storage Genius is a free, native Windows storage manager that surfaces unused apps, runaway caches, duplicates, and large files — and cleans them safely. Built with Rust. ~1.8 MB installer, no cloud, no telemetry.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Storage Genius — Reclaim gigabytes in seconds",
    template: "%s · Storage Genius",
  },
  description: DESCRIPTION,
  applicationName: "Storage Genius",
  generator: "Next.js",
  keywords: [
    "Windows storage manager",
    "disk cleanup",
    "uninstaller",
    "cache cleaner",
    "duplicate file finder",
    "large file finder",
    "Tauri",
    "Rust",
    "free disk cleaner",
    "Storage Genius",
  ],
  authors: [{ name: "Storage Genius" }],
  creator: "Storage Genius",
  publisher: "Storage Genius",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Storage Genius",
    title: "Storage Genius — Reclaim gigabytes in seconds",
    description: DESCRIPTION,
    url: SITE_URL,
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Storage Genius — Windows storage manager",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Storage Genius — Reclaim gigabytes in seconds",
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/logo.svg",
  },
  category: "productivity",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
    { media: "(prefers-color-scheme: light)", color: "#0a0a0f" },
  ],
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0f] text-zinc-100">
        {children}
      </body>
    </html>
  );
}
