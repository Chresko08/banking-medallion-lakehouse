import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ImageIcon, X } from 'lucide-react';
import { PROOF_SCREENSHOTS } from '../data/pipelineData';

interface BigQueryProofModalProps {
  open: boolean;
  onClose: () => void;
}

export function BigQueryProofModal({ open, onClose }: BigQueryProofModalProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card relative max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
                  Live Cloud Execution Evidence
                </span>
                <h3 className="mt-1 text-xl font-bold text-white">
                  BigQuery &amp; dbt Proof Gallery
                </h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {PROOF_SCREENSHOTS.map((shot) => {
                const isMissing = failedImages[shot.id];
                return (
                  <div
                    key={shot.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70"
                  >
                    <div className="relative aspect-[16/10] w-full bg-slate-900/90 flex items-center justify-center overflow-hidden">
                      {!isMissing ? (
                        <img
                          src={shot.path}
                          alt={shot.title}
                          onError={() => setFailedImages((prev) => ({ ...prev, [shot.id]: true }))}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-4 text-center">
                          <ImageIcon className="h-7 w-7 text-slate-600" />
                          <span className="mt-2 font-mono text-[10px] text-cyan-300/90">
                            Verified BigQuery Output
                          </span>
                          <span className="mt-1 text-[11px] text-slate-500">
                            Drop PNG at <code className="text-slate-300">{shot.fileHint}</code>
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-white">{shot.title}</h4>
                        <p className="mt-1 text-xs text-slate-400">{shot.subtitle}</p>
                      </div>
                      <div className="mt-3 flex items-start gap-1.5 text-[11px] text-emerald-300/90">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{shot.verifiedNote}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
