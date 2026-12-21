import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, CreditCard, Landmark, PieChart, ShieldCheck } from 'lucide-react';
import {
  BRANCH_PERFORMANCE,
  CARD_ADOPTION,
  LOAN_HEALTH,
  PRODUCT_REVENUE,
} from '../data/pipelineData';

type KpiTab = 'branches' | 'products' | 'loans' | 'cards';

const TABS: { id: KpiTab; label: string; icon: typeof Building2 }[] = [
  { id: 'branches', label: 'Branch Performance', icon: Building2 },
  { id: 'products', label: 'Product Revenue', icon: PieChart },
  { id: 'loans', label: 'Loan Risk Health', icon: Landmark },
  { id: 'cards', label: 'Card Adoption & AML', icon: CreditCard },
];

const formatGBP = (n: number) =>
  n >= 1_000_000
    ? `£${(n / 1_000_000).toFixed(2)}M`
    : `£${(n / 1_000).toFixed(0)}k`;

export function GoldKpiShowcase() {
  const [tab, setTab] = useState<KpiTab>('branches');
  const maxBranchVol = BRANCH_PERFORMANCE[0].volume;

  return (
    <section id="kpis" className="relative py-16 sm:py-24 border-t border-slate-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-yellow-300">
              Gold Analytics Layer
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Executive KPI Datamarts
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Real non-PII aggregated outputs produced by the 8 Gold BigQuery tables across 8 UK branches and 5 banking products.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="mb-6 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-yellow-400/50 bg-yellow-400/15 text-yellow-200 shadow-lg shadow-yellow-500/10'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active KPI Panel */}
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {tab === 'branches' && (
              <motion.div
                key="branches"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      gold_branch_performance — Volume Leaderboard
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Total clean transaction volume: <span className="font-mono text-yellow-300">£13.75M</span> across 8 branches
                    </p>
                  </div>
                  <span className="rounded-lg border border-yellow-400/20 bg-yellow-400/10 px-2.5 py-1 font-mono text-[11px] text-yellow-200">
                    DENSE_RANK() BY VOLUME
                  </span>
                </div>

                <div className="space-y-3.5">
                  {BRANCH_PERFORMANCE.map((b, idx) => {
                    const widthPct = (b.volume / maxBranchVol) * 100;
                    return (
                      <div key={b.branch} className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-800 font-mono text-[11px] font-bold text-yellow-300">
                              #{idx + 1}
                            </span>
                            <span className="font-semibold text-white">{b.branch}</span>
                            <span className="hidden sm:inline text-slate-500">• {b.region}</span>
                          </div>
                          <div className="flex items-center gap-4 font-mono">
                            <span className="text-slate-400 hidden md:inline">{b.transactions.toLocaleString()} txns</span>
                            <span className="font-bold text-yellow-300">{formatGBP(b.volume)}</span>
                          </div>
                        </div>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPct}%` }}
                            transition={{ duration: 0.55, delay: idx * 0.04 }}
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-yellow-300"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {tab === 'products' && (
              <motion.div
                key="products"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-6">
                  <h3 className="text-base font-bold text-white">
                    gold_product_revenue — Volume Share by Account Type
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    BusinessChecking leads with 25.28% of total banking volume (£3.48M)
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {PRODUCT_REVENUE.map((p, idx) => (
                    <div
                      key={p.name}
                      className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-sm font-bold text-white">{p.name}</span>
                          <span
                            className="rounded-md px-2 py-0.5 font-mono text-xs font-bold"
                            style={{ backgroundColor: `${p.color}20`, color: p.color }}
                          >
                            {p.sharePct}%
                          </span>
                        </div>
                        <div className="mt-3 font-mono text-2xl font-bold text-slate-100">
                          {formatGBP(p.volume)}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          {p.accounts} accounts • {p.transactions.toLocaleString()} transactions
                        </div>
                      </div>
                      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${p.sharePct * 3.5}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.06 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {tab === 'loans' && (
              <motion.div
                key="loans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      gold_loan_portfolio_health — Credit Risk &amp; Delinquency
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      £14.26M total principal disbursed across 110 loans — automated branch risk tiering
                    </p>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300">
                      HIGH_RISK ≥ 15%
                    </span>
                    <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
                      MEDIUM_RISK ≥ 5%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {LOAN_HEALTH.map((l) => {
                    const isHigh = l.tier === 'HIGH_RISK';
                    return (
                      <div
                        key={l.branch}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">{l.branch}</div>
                          <div className="mt-1 font-mono text-xs text-slate-400">
                            {l.totalLoans} loans • {formatGBP(l.principal)} principal
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${
                              isHigh
                                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {l.tier}
                          </span>
                          <div className="mt-1 font-mono text-sm font-bold text-slate-200">
                            {l.delinquencyPct}%{' '}
                            <span className="text-[11px] font-normal text-slate-400">
                              ({l.atRisk} at risk)
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {tab === 'cards' && (
              <motion.div
                key="cards"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <h3 className="text-base font-bold text-white">
                    gold_card_adoption — Cross-Sell Segmentation (372 Customers)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 mb-5">
                    Actionable product penetration signals joining SCD2 active customers with active cards
                  </p>
                  <div className="space-y-3.5">
                    {CARD_ADOPTION.map((c) => (
                      <div key={c.segment} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">{c.segment}</span>
                          <span className="font-mono text-slate-300">
                            {c.count} customers ({c.pct}%)
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${c.pct}%` }}
                            transition={{ duration: 0.6 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                        </div>
                        <div className="mt-1.5 font-mono text-[11px] text-slate-400">
                          Next Action: <span className="text-slate-200">{c.action}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-5">
                    <div className="flex items-center gap-2 text-cyan-300">
                      <ShieldCheck className="h-4 w-4" />
                      <h4 className="text-sm font-bold text-white">Compliance Surveillance</h4>
                    </div>
                    <div className="mt-4 space-y-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-amber-300">gold_suspicious_high_value</span>
                          <span className="font-mono text-lg font-bold text-white">6 Alerts</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          3 CRITICAL (≥ £100k) and 3 ELEVATED (≥ £50k) outliers routed for compliance review.
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-emerald-300">gold_aml_structuring</span>
                          <span className="font-mono text-lg font-bold text-emerald-300">0 Alerts</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          7-day rolling window monitors near-threshold £9k–£9.99k cash deposits (smurfing guard).
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
