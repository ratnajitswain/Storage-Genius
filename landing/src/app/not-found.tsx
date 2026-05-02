import Link from "next/link";
import Image from "next/image";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex-1 grid place-items-center px-6 py-24">
      <div className="max-w-md text-center">
        <Image src="/logo.svg" alt="" width={72} height={72} className="mx-auto mb-6 opacity-80" />
        <h1 className="text-4xl font-bold tracking-tight">404 — page not found</h1>
        <p className="mt-3 text-zinc-400">
          The page you&apos;re looking for has moved or never existed.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
        >
          ← Back to Storage Genius
        </Link>
      </div>
    </main>
  );
}
