import { motion } from 'framer-motion';
import { ArrowDownRight, CheckCircle2, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import { REPO_URL } from '../data/pipelineData';

interface HeroProps {
  onOpenProof: () => void;
}

const HEADLINE_STATS = [
  { label: 'BigQuery Tables', value: '28', sub: '10 Bronze • 10 Silver • 8 Gold', accent: 'text-cyan-300' },
  { label: 'Clean Txn Volume', value: '£13.75M', sub: '9,575 validated transactions', accent: 'text-yellow-300' },
  { label: 'Bad Txns Isolated', value: '3,585', sub: '4 automated DQ rules', accent: 'text-rose-400' },
  { label: 'dbt Quality Tests', value: '100%', sub: '19/19 passing • zero warnings', accent: 'text-emerald-400' },
];

export function Hero({ onOpenProof }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Subtle radial glow & animated data streams */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/12 via-cyan-500/16 to-yellow-400/12 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
            <span>Medallion Architecture • GCP BigQuery • dbt • Python</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl leading-[1.08]">
            Enterprise Banking{' '}
            <span className="bg-gradient-to-r from-amber-300 via-cyan-300 to-yellow-300 bg-clip-text text-transparent">
              Data Lakehouse
            </span>
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            An end-to-end, replay-safe financial data platform that parses interleaved banking feeds,
            tracks customer &amp; account history with <strong className="text-white">SCD Type 2</strong>,
            quarantines faulty transactions automatically, and powers <strong className="text-white">8 executive KPI datamarts</strong>.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#flow"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/25 hover:brightness-110 transition-all"
            >
              <Layers className="h-4 w-4" />
              Explore Data Flow
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <button
              onClick={onOpenProof}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-5 py-3 text-sm font-semibold text-amber-200 hover:bg-amber-500/20 transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              BigQuery Proof
            </button>

            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:bg-slate-800 transition-all"
            >
              <GithubIcon className="h-4 w-4" />
              GitHub Repository
            </a>
          </div>
        </motion.div>

        {/* Headline KPI Cards */}
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HEADLINE_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 + idx * 0.08 }}
              className="glass-card glass-card-hover rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {stat.label}
                </span>
                {stat.label.includes('Bad') && <ShieldAlert className="h-4 w-4 text-rose-400/80" />}
              </div>
              <div className={`mt-2 font-mono text-3xl font-bold tracking-tight ${stat.accent}`}>
                {stat.value}
              </div>
              <div className="mt-1.5 text-xs text-slate-400">{stat.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
