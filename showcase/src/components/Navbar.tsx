import { Database, ShieldCheck } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import { REPO_URL } from '../data/pipelineData';

interface NavbarProps {
  onOpenProof: () => void;
}

export function Navbar({ onOpenProof }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060A13]/80 backdrop-blur-xl">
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

        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400/60 hover:bg-slate-800/90 transition-all"
        >
          <GithubIcon className="h-4 w-4" />
          <span>View Code</span>
        </a>
      </div>
    </header>
  );
}
