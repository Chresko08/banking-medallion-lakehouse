import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Cloud,
  Database,
  GitBranch,
  ShieldAlert,
  Trophy,
  CheckCircle2,
  Cpu,
} from 'lucide-react';

type StageId = 'source' | 'bronze' | 'silver' | 'quarantine' | 'gold';

interface StageConfig {
  id: StageId;
  title: string;
  tag: string;
  shortMetric: string;
  color: string;
  ring: string;
  bg: string;
  icon: typeof Cloud;
  whatItDoes: string;
  whyItMatters: string;
  highlights: string[];
  artifacts: string[];
}

const STAGES: StageConfig[] = [
  {
    id: 'source',
    title: 'GCS Source Feeds',
    tag: 'RAW INPUT',
    shortMetric: '3 Daily Batches',
    color: 'text-violet-300',
    ring: 'border-violet-400/50 shadow-violet-500/20',
    bg: 'from-violet-500/15 to-violet-500/5',
    icon: Cloud,
    whatItDoes:
      'Stores multi-entity interleaved pipe-delimited files (Day 0 full seed + Day 1 & Day 2 incremental deltas) in Google Cloud Storage.',
    whyItMatters:
      'Real-world core banking exports rarely arrive as clean CSVs. A custom pure-Python streaming block parser (zero pandas overhead) splits HDR/FTR blocks across 10 entities.',
    highlights: [
      'Parses 10 interleaved banking entities in one pass',
      'Guards against malformed rows & extra delimiters',
      'Parameterized runner: ./run_pipeline.sh DAY_0 | DAY_1 | DAY_2',
    ],
    artifacts: ['day0_interleaved.txt', 'day1_interleaved.txt', 'day2_interleaved.txt'],
  },
  {
    id: 'bronze',
    title: 'Bronze Layer',
    tag: 'RAW LAKEHOUSE',
    shortMetric: '10 BigQuery Tables',
    color: 'text-amber-300',
    ring: 'border-amber-400/50 shadow-amber-500/20',
    bg: 'from-amber-500/15 to-amber-500/5',
    icon: Database,
    whatItDoes:
      'Lands immutable raw strings into 10 BigQuery tables enriched with SHA-256 record hashes, batch IDs, source file URIs, and UTC ingestion timestamps.',
    whyItMatters:
      'Guarantees full audit lineage and replay safety: re-running any daily batch cleanly replaces only that batch ID without duplicating records.',
    highlights: [
      'Deterministic SHA-256 _record_hash per row',
      'Idempotent batch-level replay safety',
      'Zero schema-on-read crashes via STRING landing',
    ],
    artifacts: ['bronze_transactions (12,985)', 'bronze_accounts (510)', 'bronze_customers (398)', '+7 master tables'],
  },
  {
    id: 'silver',
    title: 'Silver & SCD2',
    tag: 'CONFORMED & VERSIONED',
    shortMetric: '10 Tables / Views',
    color: 'text-cyan-300',
    ring: 'border-cyan-400/50 shadow-cyan-500/20',
    bg: 'from-cyan-500/15 to-cyan-500/5',
    icon: GitBranch,
    whatItDoes:
      'Casts types, tracks bi-temporal history for Customers & Accounts using dbt Snapshots (SCD Type 2), and merges clean transactions into a date-partitioned fact table.',
    whyItMatters:
      'Auditors and compliance teams can query what a customer KYC status or account balance was on any past date while analytics query fast clustered tables.',
    highlights: [
      'SCD Type 2 snapshots: customers_scd2 & accounts_scd2',
      'Partitioned by TransactionDate & clustered by AccountID/Channel',
      '19 automated dbt tests (unique & not_null) verify every run',
    ],
    artifacts: ['silver_transactions (9,575)', 'accounts_scd2 (499)', 'customers_scd2 (392)', 'silver_accounts (484)'],
  },
  {
    id: 'quarantine',
    title: 'Quarantine Gate',
    tag: 'DATA QUALITY FIREWALL',
    shortMetric: '3,585 Flagged',
    color: 'text-rose-400',
    ring: 'border-rose-400/50 shadow-rose-500/20',
    bg: 'from-rose-500/15 to-rose-500/5',
    icon: ShieldAlert,
    whatItDoes:
      'Intercepts invalid transactions before they enter Silver or Gold, routing each failure into quarantine_txns with an explicit rule code and failure reason.',
    whyItMatters:
      'Prevents silent KPI corruption without dropping bad records on the floor—operations teams get an auditable exception queue to investigate.',
    highlights: [
      'OVERDRAFT_VIOLATION: 2,789 breaches caught',
      'INVALID_TXN_DATE: 786 out-of-range dates isolated',
      'CURRENCY_MISMATCH: 10 currency conflicts blocked',
    ],
    artifacts: ['quarantine_txns (3,585 rule rows)', 'DUPLICATE_TXN guard', 'Incremental merge watermark'],
  },
  {
    id: 'gold',
    title: 'Gold KPIs',
    tag: 'EXECUTIVE DATAMARTS',
    shortMetric: '8 Analytics Tables',
    color: 'text-yellow-300',
    ring: 'border-yellow-400/50 shadow-yellow-500/20',
    bg: 'from-yellow-500/15 to-yellow-500/5',
    icon: Trophy,
    whatItDoes:
      'Materializes 8 BI-ready BigQuery tables covering AML structuring detection, high-value surveillance, branch rankings, product yields, loan risk, and card cross-sell.',
    whyItMatters:
      'Delivers sub-second executive dashboards with pre-joined, governed metrics—zero complex SQL required by business analysts or Looker/Tableau.',
    highlights: [
      'AML Structuring & £50k+ High-Value Surveillance',
      'Branch Volume Leaderboard (£13.75M total volume)',
      'Loan Delinquency Risk Tiers & Card Cross-Sell Engine',
    ],
    artifacts: ['gold_branch_performance', 'gold_product_revenue', 'gold_loan_portfolio_health', 'gold_card_adoption'],
  },
];

export function MedallionFlow() {
  const [activeId, setActiveId] = useState<StageId>('silver');
  const activeStage = STAGES.find((s) => s.id === activeId)!;

  return (
    <section id="flow" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Interactive Architecture
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Live Medallion Data Flow
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Click any stage below to inspect how raw interleaved files transform into governed financial KPIs.
          </p>
        </div>

        {/* Animated Pipeline Diagram */}
        <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
          {/* Desktop Animated Flow Connectors */}
          <div className="relative">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-5 relative z-10">
              {STAGES.filter((s) => s.id !== 'quarantine').map((stage, idx) => {
                const Icon = stage.icon;
                const isSelected = activeId === stage.id;
                return (
                  <div key={stage.id} className="relative flex flex-col">
                    <motion.button
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveId(stage.id)}
                      className={`group relative w-full rounded-2xl border p-5 text-left transition-all cursor-pointer bg-gradient-to-b ${stage.bg} ${
                        isSelected
                          ? `${stage.ring} shadow-lg bg-slate-900/90`
                          : 'border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-mono text-[10px] font-semibold tracking-wider ${stage.color}`}>
                          {stage.tag}
                        </span>
                        <Icon className={`h-5 w-5 ${stage.color}`} />
                      </div>
                      <h3 className="mt-3 text-base font-bold text-white">{stage.title}</h3>
                      <p className="mt-1 font-mono text-xs text-slate-300">{stage.shortMetric}</p>

                      {isSelected && (
                        <motion.div
                          layoutId="activeStageGlow"
                          className="absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                        />
                      )}
                    </motion.button>

                    {/* Animated horizontal packet stream between desktop columns */}
                    {idx < 3 && (
                      <div className="pointer-events-none hidden lg:flex absolute top-1/2 -right-5 z-0 w-5 -translate-y-1/2 items-center justify-center">
                        <div className="relative h-0.5 w-full bg-slate-700/80 overflow-hidden">
                          <motion.div
                            className="absolute top-0 h-full w-3 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-amber-300"
                            animate={{ x: [-12, 24] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear', delay: idx * 0.35 }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quarantine Gate Branch below Silver */}
            <div className="mt-5 flex flex-col items-center lg:grid lg:grid-cols-4 lg:gap-5">
              <div className="hidden lg:block" />
              <div className="hidden lg:block" />
              <div className="w-full flex flex-col items-center">
                {/* Vertical animated drop connector */}
                <div className="relative h-7 w-0.5 bg-rose-500/30 overflow-hidden">
                  <motion.div
                    className="absolute left-0 w-full h-3 bg-gradient-to-b from-transparent via-rose-400 to-transparent"
                    animate={{ y: [-12, 32] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
                {(() => {
                  const qStage = STAGES.find((s) => s.id === 'quarantine')!;
                  const QIcon = qStage.icon;
                  const isSelected = activeId === 'quarantine';
                  return (
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveId('quarantine')}
                      className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer bg-gradient-to-b ${qStage.bg} ${
                        isSelected
                          ? `${qStage.ring} shadow-lg`
                          : 'border-rose-500/25 hover:border-rose-400/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-rose-400">
                          {qStage.tag}
                        </span>
                        <QIcon className="h-4 w-4 text-rose-400" />
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between">
                        <span className="text-sm font-bold text-white">{qStage.title}</span>
                        <span className="font-mono text-xs text-rose-300">{qStage.shortMetric}</span>
                      </div>
                    </motion.button>
                  );
                })()}
              </div>
              <div className="hidden lg:flex items-center justify-center pl-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-300/90">
                  <div className="flex items-center gap-2 font-semibold">
                    <Cpu className="h-4 w-4 text-emerald-400" />
                    <span>Zero-Pollution Guarantee</span>
                  </div>
                  <p className="mt-1 text-slate-400 leading-relaxed">
                    Invalid transactions are isolated before reaching Gold KPI tables.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Stage Explanation Drawer */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/70 p-6"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-2.5">
                    <span className={`font-mono text-xs font-semibold uppercase tracking-wider ${activeStage.color}`}>
                      {activeStage.tag}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-sm font-bold text-white">{activeStage.title}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">{activeStage.whatItDoes}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    <span className="font-semibold text-slate-200">Why it matters: </span>
                    {activeStage.whyItMatters}
                  </p>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between gap-4 border-t border-slate-800 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                  <ul className="space-y-2">
                    {activeStage.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${activeStage.color}`} />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-1.5">
                    {activeStage.artifacts.map((art) => (
                      <span
                        key={art}
                        className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-300"
                      >
                        {art}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
