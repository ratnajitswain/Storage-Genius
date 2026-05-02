import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — Storage Genius",
  description:
    "Storage Genius collects zero data. Everything runs locally on your machine. No telemetry, no cloud, no accounts.",
};

const sections = [
  {
    icon: "🚫",
    title: "No Data Collection — Ever",
    body: "Storage Genius does not collect, record, transmit, or store any personal data. Not now, not in a future update. The app has no network permission requirements beyond what Windows itself grants to any desktop application.",
  },
  {
    icon: "💻",
    title: "100% Local Processing",
    body: "Every scan, analysis, and cleanup operation runs entirely on your own machine. File paths, app names, sizes, and modification dates are read locally, processed in memory, and discarded when you close the app. None of that information ever leaves your computer.",
  },
  {
    icon: "🌐",
    title: "No Internet Connection Required",
    body: "Storage Genius works completely offline. It does not ping any server, phone home, check for analytics endpoints, or make any network requests. You can run it on an air-gapped machine and it will work identically.",
  },
  {
    icon: "🔑",
    title: "No Accounts or Sign-In",
    body: "There is no account system, no login, no email required. You download the installer, run it, and that's it. We never ask for — and therefore cannot leak — any identifying information.",
  },
  {
    icon: "📊",
    title: "No Telemetry or Analytics",
    body: "There are no crash reporters, usage trackers, heatmaps, or analytics SDKs bundled in the app. We have no idea how many people use it, which features they click, or what errors they encounter — and that's intentional.",
  },
  {
    icon: "🍪",
    title: "No Cookies or Trackers on This Website",
    body: "This landing page uses no cookies, no third-party tracking pixels, and no ad networks. If we add analytics in the future we will update this policy and give you an explicit opt-in.",
  },
  {
    icon: "📁",
    title: "What the App Reads (and Why)",
    body: "To surface disk usage, Storage Genius reads file-system metadata (names, sizes, last-modified timestamps) and the Windows Registry for installed-app information. This data is used only to build the in-app display and is never written to disk beyond what Windows normally caches, never sent anywhere, and cleared from memory when you exit.",
  },
  {
    icon: "🔓",
    title: "Open Source",
    body: "Don't take our word for it — the source code is MIT-licensed and publicly available. You can audit every line of Rust and TypeScript to verify that no telemetry or network calls are present.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex-1">
      {/* ───── Header ───── */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0a0a0f]/70 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.svg" alt="Storage Genius" width={32} height={32} priority />
            <span className="font-semibold tracking-tight">Storage Genius</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm text-zinc-400">
            <Link href="/#features" className="hover:text-white transition-colors hidden sm:inline">
              Features
            </Link>
            <Link href="/#faq" className="hover:text-white transition-colors hidden sm:inline">
              FAQ
            </Link>
            <Link
              href="/downloads/StorageGenius-setup.exe"
              className="text-white font-medium px-4 py-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all"
            >
              Download
            </Link>
          </nav>
        </div>
      </header>

      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden">
        {/* background glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 60% 40% at 50% -10%, rgba(124,58,237,0.18) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
          {/* shield badge */}
          <div className="fade-up inline-flex items-center gap-2 text-xs uppercase tracking-[2px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 rounded-full mb-8">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Privacy-first by design
          </div>

          <h1 className="fade-up delay-100 text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-white via-white to-violet-300 bg-clip-text text-transparent">
            Your data stays
            <br />
            on your machine.
          </h1>

          <p className="fade-up delay-200 mt-6 max-w-2xl mx-auto text-lg text-zinc-400 leading-relaxed">
            Storage Genius is a fully local, offline application. We collect{" "}
            <span className="text-white font-semibold">zero</span> data — no telemetry, no cloud sync,
            no accounts. What happens on your PC stays on your PC.
          </p>

          {/* trust pills */}
          <div className="fade-up delay-300 mt-8 flex flex-wrap justify-center gap-3">
            {[
              "No telemetry",
              "No cloud",
              "No accounts",
              "No cookies",
              "Open source",
              "Works offline",
            ].map((pill) => (
              <span
                key={pill}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300"
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-emerald-400"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {pill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Summary card ───── */}
      <section className="pb-16">
        <div className="max-w-3xl mx-auto px-6">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 md:p-8 flex gap-5">
            <div className="text-3xl shrink-0">🔒</div>
            <div>
              <p className="font-semibold text-emerald-300 mb-1">The short version</p>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Storage Genius does <strong className="text-white">not</strong> collect any personal
                information. All processing happens locally on your device. No data is ever sent to any
                server. The app functions entirely without an internet connection. This is not a
                loophole-filled legal document — it is a genuine commitment baked into the
                architecture.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───── Policy sections ───── */}
      <section className="py-4 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6">
          <div className="space-y-5">
            {sections.map((s) => (
              <div
                key={s.title}
                className="group relative rounded-2xl border border-white/10 bg-white/[0.02] p-6 hover:border-indigo-400/30 hover:bg-white/[0.04] transition-all"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/0 to-violet-500/0 group-hover:from-indigo-500/5 group-hover:to-violet-500/5 transition-all pointer-events-none" />
                <div className="flex items-start gap-4">
                  <span className="text-2xl shrink-0 mt-0.5">{s.icon}</span>
                  <div>
                    <h2 className="font-semibold text-lg mb-2">{s.title}</h2>
                    <p className="text-sm text-zinc-400 leading-relaxed">{s.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Contact / Updates ───── */}
      <section className="py-20 border-t border-white/5 mt-12">
        <div className="max-w-3xl mx-auto px-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
            <h2 className="font-semibold text-lg mb-2">Changes to This Policy</h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-4">
              If we ever change how data is handled (for example, by adding optional crash reporting),
              we will update this page and bump the version below. We will never introduce data
              collection silently.
            </p>
            <p className="text-xs text-zinc-600">
              Last updated: May 2025 · Policy version 1.0
            </p>
          </div>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm text-zinc-500">
            <Image src="/logo.svg" alt="" width={20} height={20} />
            Storage Genius · © {new Date().getFullYear()}
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <Link href="/#features" className="hover:text-white transition-colors">
              Features
            </Link>
            <Link href="/#faq" className="hover:text-white transition-colors">
              FAQ
            </Link>
            <Link href="/privacy" className="text-white transition-colors">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
