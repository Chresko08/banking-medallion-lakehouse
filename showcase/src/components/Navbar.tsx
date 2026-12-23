import { useState } from 'react';
import { Database, Menu, ShieldCheck, X } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import { REPO_URL } from '../data/pipelineData';

interface NavbarProps {
  onOpenProof: () => void;
}

export function Navbar({ onOpenProof }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060A13]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/20 via-cyan-500/20 to-yellow-400/20 border border-cyan-400/30 group-hover:border-cyan-300/60 transition-colors">
            <Database className="h-4.5 w-4.5 text-cyan-300" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-white">
              Banking Lakehouse
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
              GCP BigQuery • dbt
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          <a href="#flow" className="hover:text-cyan-300 transition-colors">
            Data Flow
          </a>
          <a href="#simulator" className="hover:text-cyan-300 transition-colors">
            Day 0–2 Simulator
          </a>
          <a href="#kpis" className="hover:text-cyan-300 transition-colors">
            Gold KPIs
          </a>
          <button
            onClick={onOpenProof}
            className="inline-flex items-center gap-1.5 text-amber-300/90 hover:text-amber-200 transition-colors cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            BigQuery Proof
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400/60 hover:bg-slate-800/90 transition-all"
          >
            <GithubIcon className="h-4 w-4" />
            <span className="hidden sm:inline">View Code</span>
          </a>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 p-2 text-slate-200 hover:border-cyan-400/60 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-slate-800/80 bg-[#060A13]/95 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-slate-200">
            <a
              href="#flow"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800/80"
            >
              Data Flow
            </a>
            <a
              href="#simulator"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800/80"
            >
              Day 0–2 Simulator
            </a>
            <a
              href="#kpis"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800/80"
            >
              Gold KPIs
            </a>
            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenProof();
              }}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-amber-300 hover:bg-slate-800/80 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              BigQuery Proof Gallery
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
