import { PatternStudio } from "@/components/PatternStudio";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 pb-16">
      <PatternStudio />
      <footer className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 text-sm text-slate-400">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p>Precision-grade generative pattern engine crafted for Vercel deployment.</p>
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-wide">
            <span className="rounded-md border border-slate-700 px-2 py-1">Deterministic</span>
            <span className="rounded-md border border-slate-700 px-2 py-1">Agent Orchestrated</span>
            <span className="rounded-md border border-slate-700 px-2 py-1">Export Ready</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
