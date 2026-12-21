import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, ShieldAlert, TrendingUp } from 'lucide-react';
import {
  DAY_SUMMARIES,
  QUARANTINE_RULES,
  TABLE_COUNTS,
  type DayKey,
} from '../data/pipelineData';

const DAYS: DayKey[] = ['DAY_0', 'DAY_1', 'DAY_2'];

const KEY_DYNAMIC_TABLES = TABLE_COUNTS.filter((t) =>
  [
    'bronze_accounts',
    'bronze_customers',
    'accounts_scd2',
    'customers_scd2',
    'silver_accounts',
    'gold_card_adoption',
    'gold_dormant_accounts',
  ].includes(t.table)
);

export function DaySimulator() {
  const [selectedDay, setSelectedDay] = useState<DayKey>('DAY_2');
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setSelectedDay((prev) => {
        const idx = DAYS.indexOf(prev);
        return DAYS[(idx + 1) % DAYS.length];
      });
    }, 2600);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const summary = DAY_SUMMARIES[selectedDay];

  const getCount = (row: (typeof TABLE_COUNTS)[number]) =>
    selectedDay === 'DAY_0' ? row.day0 : selectedDay === 'DAY_1' ? row.day1 : row.day2;

  return (
    <section id="simulator" className="relative py-16 sm:py-24 border-t border-slate-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-400">
              Incremental &amp; SCD Type 2 Verification
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Day 0 → Day 1 → Day 2 Live Simulator
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
              {DAYS.map((day) => {
                const active = selectedDay === day;
                return (
                  <button
                    key={day}
                    onClick={() => {
                      setAutoPlay(false);
                      setSelectedDay(day);
                    }}
                    className={`relative rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                      active ? 'text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dayPill"
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-300 to-yellow-300"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{day.replace('_', ' ')}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setAutoPlay((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
              title="Auto-cycle through Day 0, Day 1, and Day 2"
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5 text-amber-300" /> : <Play className="h-3.5 w-3.5 text-cyan-300" />}
              <span className="hidden sm:inline">{autoPlay ? 'Pause' : 'Play'}</span>
            </button>
          </div>
        </div>

        {/* Narrative + 4 Live Counters */}
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-5">
            <div>
              <h3 className="text-lg font-bold text-white">{summary.label}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{summary.subtitle}</p>
            </div>
            <span className="inline-flex items-center rounded-lg border border-slate-700/80 bg-slate-950/70 px-3 py-1.5 font-mono text-xs text-cyan-300">
              {summary.sourceFile}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">{summary.narrative}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total Bronze Rows', val: summary.totalBronze.toLocaleString(), color: 'text-amber-300' },
              { label: 'SCD2 History Rows', val: summary.scd2Versions.toLocaleString(), color: 'text-cyan-300' },
              { label: 'Active Accounts', val: summary.activeAccounts.toLocaleString(), color: 'text-emerald-300' },
              { label: 'Dormant Alerts', val: summary.dormantAccounts.toLocaleString(), color: 'text-yellow-300' },
            ].map((m) => (
              <div key={m.label} className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">{m.label}</div>
                <motion.div
                  key={`${selectedDay}-${m.label}`}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-1.5 font-mono text-2xl font-bold ${m.color}`}
                >
                  {m.val}
                </motion.div>
              </div>
            ))}
          </div>

          {/* Two-column: Dynamic Table Delta Matrix + Quarantine Rule Breakdown */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Delta Matrix */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-cyan-300" />
                  <h4 className="text-sm font-bold text-white">Verified Row Progression</h4>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Delta vs Day 0</span>
              </div>

              <div className="space-y-2.5">
                {KEY_DYNAMIC_TABLES.map((row) => {
                  const current = getCount(row);
                  const diff = current - row.day0;
                  const layerBadge =
                    row.layer === 'Bronze'
                      ? 'text-amber-300 bg-amber-500/10 border-amber-500/20'
                      : row.layer === 'Silver'
                        ? 'text-cyan-300 bg-cyan-500/10 border-cyan-500/20'
                        : 'text-yellow-300 bg-yellow-500/10 border-yellow-500/20';

                  return (
                    <div
                      key={row.table}
                      className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/50 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${layerBadge}`}>
                          {row.layer}
                        </span>
                        <span className="truncate font-mono text-xs text-slate-200">{row.table}</span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <motion.span
                          key={`${row.table}-${current}`}
                          initial={{ scale: 1.12, color: '#67E8F9' }}
                          animate={{ scale: 1, color: '#F8FAFC' }}
                          className="font-mono text-sm font-bold"
                        >
                          {current.toLocaleString()}
                        </motion.span>
                        <span
                          className={`w-12 text-right font-mono text-xs font-semibold ${
                            diff > 0
                              ? 'text-emerald-400'
                              : diff < 0
                                ? 'text-amber-300'
                                : 'text-slate-500'
                          }`}
                        >
                          {diff > 0 ? `+${diff}` : diff === 0 ? '—' : diff}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quarantine Gate Breakdown */}
            <div className="lg:col-span-5 rounded-2xl border border-rose-500/20 bg-rose-950/15 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <h4 className="text-sm font-bold text-white">Quarantine Gate Breakdown</h4>
                </div>
                <span className="font-mono text-xs font-semibold text-rose-300">3,585 rules</span>
              </div>

              <p className="mb-4 text-xs leading-relaxed text-slate-400">
                Out of <span className="font-mono text-slate-200">12,985</span> raw transactions,{' '}
                <span className="font-mono text-emerald-300">9,575</span> pass cleanly into Silver while
                invalid records are logged by rule:
              </p>

              <div className="space-y-3.5">
                {QUARANTINE_RULES.map((rule) => (
                  <div key={rule.code}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-rose-200">{rule.code}</span>
                      <span className="font-mono text-slate-300">
                        {rule.count.toLocaleString()}{' '}
                        <span className="text-slate-500">({rule.pct}%)</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.max(rule.pct, rule.count > 0 ? 2 : 0)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{rule.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
