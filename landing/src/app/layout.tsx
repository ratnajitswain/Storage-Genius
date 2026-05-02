import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Storage Genius — Reclaim gigabytes in seconds",
  description:
    "A smart Windows storage manager that surfaces unused apps, runaway caches, and hidden duplicates — and cleans them safely.",
  openGraph: {
    title: "Storage Genius",
    description:
      "Reclaim gigabytes in seconds. Smart Windows storage manager built with Rust + Tauri.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/logo.svg",
  },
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
