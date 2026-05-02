import Image from "next/image";
import Link from "next/link";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://storagegenius.app";
const DOWNLOAD_URL = "/downloads/StorageGenius-setup.exe"; // wire to your release artifact
const VERSION = "1.0.0";

const features = [
  {
    title: "Smart App Insights",
    desc: "See which apps you haven't used in 90+ days, how much space they hog, and uninstall them in one click.",
    icon: "📦",
  },
  {
    title: "Cache Reclaim",
    desc: "Detects per-app caches (Chromium, Electron, system temp) and clears them safely without breaking the app.",
    icon: "🧹",
  },
  {
    title: "Duplicate Hunter",
    desc: "Finds same-size file groups across your home directory so you can decide what to keep.",
    icon: "⊘",
  },
  {
    title: "Large File Radar",
    desc: "Surfaces the heaviest files lurking in your system, sorted by size with one-click open or trash.",
    icon: "📂",
  },
  {
    title: "Risk-aware Cleaning",
    desc: "Every recommendation is tagged Safe / Review / Caution. Only the safe stuff is auto-selected.",
    icon: "🛡️",
  },
  {
    title: "Native Speed",
    desc: "Built with Rust + Tauri. 1.8 MB installer, no Electron bloat, no telemetry, no background services.",
    icon: "⚡",
  },
];

const stats = [
  { v: "1.8 MB", l: "installer size" },
  { v: "<1s", l: "drive overview" },
  { v: "0", l: "background processes" },
  { v: "100%", l: "local — no cloud" },
];

const faqs = [
  {
    q: "Will it delete anything without asking?",
    a: "No. Storage Genius previews every action and only deletes what you explicitly select. Files are sent to the Recycle Bin where possible so you can restore.",
  },
  {
    q: "Does it phone home?",
    a: "No telemetry, no analytics, no account. The app runs entirely on your machine.",
  },
  {
    q: "How does \"unused 90+ days\" work?",
    a: "We probe each app's install folder and matching AppData directories for the most recent file modification time. If nothing inside has changed in 90 days, we flag it.",
  },
  {
    q: "What about system / driver software?",
    a: "Microsoft system components and child uninstall entries are filtered out. The Uninstall button only appears for apps that registered an uninstaller string.",
  },
  {
    q: "Which Windows versions are supported?",
    a: "Windows 10 (1809+) and Windows 11, x64. ARM64 builds on request.",
  },
];

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Storage Genius",
        url: SITE,
        logo: `${SITE}/logo.svg`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: "Storage Genius",
        description:
          "A smart Windows storage manager that surfaces unused apps, runaway caches, duplicates, and large files — and cleans them safely.",
        publisher: { "@id": `${SITE}/#organization` },
        inLanguage: "en-US",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE}/#app`,
        name: "Storage Genius",
        operatingSystem: "Windows 10, Windows 11",
        applicationCategory: "UtilityApplication",
        url: SITE,
        downloadUrl: `${SITE}${DOWNLOAD_URL}`,
        softwareVersion: VERSION,
        fileSize: "1.8 MB",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${SITE}/#organization` },
        featureList: features.map((f) => f.title).join(", "),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* ───── Header ───── */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0a0a0f]/70 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.svg" alt="Storage Genius" width={32} height={32} priority />
            <span className="font-semibold tracking-tight">Storage Genius</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors hidden sm:inline">Features</a>
            <a href="#preview" className="hover:text-white transition-colors hidden sm:inline">Preview</a>
            <a href="#faq" className="hover:text-white transition-colors hidden sm:inline">FAQ</a>
            <a
              href={DOWNLOAD_URL}
              className="text-white font-medium px-4 py-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all"
            >
              Download
            </a>
          </nav>
        </div>
      </header>

      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="fade-up float inline-block mb-8">
            <Image
              src="/logo.svg"
              alt="Storage Genius logo"
              width={140}
              height={140}
              priority
              className="drop-shadow-[0_30px_60px_rgba(124,58,237,0.45)]"
            />
          </div>
          <div>
            <span className="fade-up inline-block text-xs uppercase tracking-[2px] text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1.5 rounded-full mb-6">
              v{VERSION} · Windows 10 / 11
            </span>
          </div>
          <h1 className="fade-up delay-100 text-5xl md:text-7xl font-bold tracking-tight bg-gradient-to-br from-white via-white to-violet-300 bg-clip-text text-transparent">
            Reclaim gigabytes
            <br />
            in seconds.
          </h1>
          <p className="fade-up delay-200 mt-6 max-w-2xl mx-auto text-lg text-zinc-400 leading-relaxed">
            A smart Windows storage manager that surfaces unused apps, runaway
            caches, duplicates, and large files — and cleans them safely.
            Built with Rust. No bloat, no cloud, no nonsense.
          </p>
          <div className="fade-up delay-300 mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={DOWNLOAD_URL}
              className="group inline-flex items-center gap-2 text-base font-semibold px-7 py-3.5 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download for Windows
              <span className="text-xs font-normal opacity-70 group-hover:opacity-100">v{VERSION}</span>
            </a>
            <a
              href="#features"
              className="inline-flex items-center gap-2 text-base font-medium px-6 py-3.5 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
            >
              See how it works →
            </a>
          </div>
          <p className="mt-5 text-xs text-zinc-500">
            Free · MIT Licensed · No telemetry · ~1.8 MB installer
          </p>
        </div>

        {/* stats strip */}
        <div className="max-w-5xl mx-auto px-6 pb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
            {stats.map((s) => (
              <div key={s.l} className="bg-[#0a0a0f] px-6 py-7 text-center">
                <div className="text-3xl font-bold font-mono bg-gradient-to-br from-indigo-300 to-violet-400 bg-clip-text text-transparent">
                  {s.v}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wider text-zinc-500">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Features ───── */}
      <section id="features" className="py-24 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[2px] text-violet-300 font-semibold">Features</span>
            <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
              Smarter than a cleaner.<br />Safer than doing it by hand.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="group relative rounded-2xl border border-white/10 bg-white/[0.02] p-6 hover:border-indigo-400/40 hover:bg-white/[0.04] transition-all"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/0 to-violet-500/0 group-hover:from-indigo-500/5 group-hover:to-violet-500/5 transition-all pointer-events-none" />
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Preview ───── */}
      <section id="preview" className="py-24 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[2px] text-violet-300 font-semibold">Preview</span>
            <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">A glance is enough.</h2>
            <p className="mt-4 max-w-xl mx-auto text-zinc-400">
              The Overview tile and Applications view tell you exactly where your space went and what's safe to clear.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-transparent p-3 shadow-2xl shadow-indigo-500/10">
            <div className="rounded-2xl bg-[#0c0c14] border border-white/5 p-6 md:p-8">
              <div className="flex items-center gap-2 mb-6 text-xs text-zinc-500">
                <span className="w-3 h-3 rounded-full bg-red-500/70" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <span className="w-3 h-3 rounded-full bg-green-500/70" />
                <span className="ml-3">Storage Genius — C: Drive</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <Tile label="C: USED" value="412 GB / 512 GB" sub="80% full" tone="warn" />
                <Tile label="UNUSED 90D+" value="14 apps" sub="23.4 GB reclaimable" tone="warn" />
                <Tile label="CACHE TO CLEAR" value="6.2 GB" sub="across 21 apps" tone="ok" />
              </div>

              <div className="rounded-xl border border-white/10 p-4 bg-white/[0.02]">
                <div className="text-xs uppercase tracking-wider text-zinc-500 mb-3">Application Insights</div>
                {[
                  { name: "Adobe Photoshop CC 2022", sub: "Adobe Inc · idle 187d · 412 MB cache", size: "4.8 GB" },
                  { name: "Slack", sub: "Slack Technologies · idle 124d · 1.1 GB cache", size: "1.6 GB" },
                  { name: "Postman", sub: "Postman, Inc · idle 96d · 380 MB cache", size: "820 MB" },
                ].map((row) => (
                  <div key={row.name} className="flex items-center gap-4 py-2.5 border-b border-white/5 last:border-0">
                    <div className="w-8 h-8 rounded-md bg-white/5 grid place-items-center text-sm">📦</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{row.name}</div>
                      <div className="text-xs text-zinc-500 truncate">{row.sub}</div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">UNUSED</span>
                    <span className="font-mono text-sm font-semibold">{row.size}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section id="faq" className="py-24 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[2px] text-violet-300 font-semibold">FAQ</span>
            <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">Questions, answered.</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-white/10 bg-white/[0.02] open:border-indigo-400/30 open:bg-white/[0.04] transition-colors"
              >
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 p-5 font-medium">
                  <span>{f.q}</span>
                  <svg className="w-4 h-4 text-zinc-500 transition-transform group-open:rotate-180 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </summary>
                <div className="px-5 pb-5 text-sm text-zinc-400 leading-relaxed">{f.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Final CTA ───── */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <Image src="/logo.svg" alt="" width={64} height={64} className="mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Get back the disk space you forgot you had.</h2>
          <p className="mt-5 text-zinc-400 max-w-xl mx-auto">
            One installer. Two minutes. No accounts, no upsell, no ads.
          </p>
          <a
            href={DOWNLOAD_URL}
            className="mt-9 inline-flex items-center gap-2 text-base font-semibold px-8 py-4 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/60 hover:-translate-y-0.5 transition-all"
          >
            Download Storage Genius v{VERSION}
          </a>
          <p className="mt-4 text-xs text-zinc-500">Windows 10 (1809+) / Windows 11 · x64</p>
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
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <a href="/privacy" className="hover:text-white transition-colors">Privacy</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: "ok" | "warn" }) {
  const accent = tone === "warn" ? "text-yellow-300" : "text-emerald-300";
  return (
    <div className="rounded-xl border border-white/10 p-4 bg-white/[0.02]">
      <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">{label}</div>
      <div className={`mt-2 text-xl font-bold font-mono ${accent}`}>{value}</div>
      <div className="text-xs text-zinc-500 mt-1">{sub}</div>
    </div>
  );
}
