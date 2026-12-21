import { ShieldCheck } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import { REPO_URL } from '../data/pipelineData';

interface TechStackFooterProps {
  onOpenProof: () => void;
}

const STACK = [
  'Google BigQuery',
  'Cloud Storage (GCS)',
  'dbt-BigQuery',
  'SCD Type 2 Snapshots',
  'Python 3 (Zero-Pandas)',
  'BigQuery SQL',
  'Automated DQ Quarantine',
  'GitHub Actions Pages',
];

export function TechStackFooter({ onOpenProof }: TechStackFooterProps) {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/60 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-400">
              Built With
            </span>
            <div className="mt-3 flex flex-wrap gap-2">
              {STACK.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 font-mono text-xs text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={onOpenProof}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-all cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              BigQuery Proof
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-200 transition-all"
            >
              <GithubIcon className="h-4 w-4" />
              Explore Full Repository
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Enterprise Banking Data Lakehouse • Medallion Architecture Showcase</span>
          <span className="font-mono">Chresko08/banking-medallion-lakehouse</span>
        </div>
      </div>
    </footer>
  );
}
