import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Advent } from '../hooks/useAdvent';
import { dayShort, TOTAL_DAYS } from '../lib/dates';

/** Tiroir « Mode Test » : simuler une date, tout débloquer, ouvrir/réinitialiser. */
export function TestPanel({ advent }: { advent: Advent }) {
  const [open, setOpen] = useState(false);
  const { test, realDay, currentDay, opened } = advent;
  const sliderValue = test.simulatedDay ?? Math.max(1, realDay);

  return (
    <div className="theme-paper fixed bottom-4 left-4 z-[65] text-ink">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="mb-3 w-[min(330px,calc(100vw-2rem))] rounded-2xl border border-line bg-paper/95 p-4 shadow-paper backdrop-blur"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-caps text-copper">Mode test</h3>
              <span className="text-[11px] text-muted">
                Ouverts : {opened.length}/{TOTAL_DAYS}
              </span>
            </div>

            {/* 1. Date simulée */}
            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <label htmlFor="sim-day" className="text-sm font-medium">
                  Simuler le jour
                </label>
                <span className="font-serif text-lg">
                  {test.simulatedDay ? dayShort(test.simulatedDay) : 'date réelle'}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <StepButton
                  label="Jour précédent"
                  onClick={() => advent.setSimulatedDay(Math.max(1, sliderValue - 1))}
                >
                  −
                </StepButton>
                <input
                  id="sim-day"
                  type="range"
                  min={1}
                  max={TOTAL_DAYS}
                  value={sliderValue}
                  onChange={(e) => advent.setSimulatedDay(Number(e.target.value))}
                  className="h-1 flex-1 cursor-pointer accent-[#1F4A39]"
                />
                <StepButton
                  label="Jour suivant"
                  onClick={() => advent.setSimulatedDay(Math.min(TOTAL_DAYS, sliderValue + 1))}
                >
                  +
                </StepButton>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
                <span>
                  Date réelle : {realDay === 0 ? 'avant le 1er décembre' : dayShort(realDay)} · jour effectif :{' '}
                  {currentDay || '—'}
                </span>
                {test.simulatedDay !== null && (
                  <button onClick={() => advent.setSimulatedDay(null)} className="underline hover:text-ink">
                    Revenir au réel
                  </button>
                )}
              </div>
            </div>

            {/* 2. Tout débloquer */}
            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl bg-linen px-3 py-2.5">
              <span className="text-sm font-medium">Tout débloquer (test)</span>
              <span className="relative inline-flex">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={test.unlockAll}
                  onChange={(e) => advent.setUnlockAll(e.target.checked)}
                />
                <span className="h-6 w-11 rounded-full bg-[#d9d0bf] transition peer-checked:bg-pine" />
                <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
              </span>
            </label>

            {/* 3. Actions */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={advent.openAll}
                className="rounded-xl border border-line px-3 py-2 text-sm transition hover:border-gold hover:bg-[#fbf3e3]"
              >
                Ouvrir les 24
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Refermer tous les coffrets ?')) advent.resetProgress();
                }}
                className="rounded-xl border border-line px-3 py-2 text-sm transition hover:border-brick hover:bg-[#f8e9e4]"
              >
                Réinitialiser
              </button>
            </div>
            <button
              onClick={advent.resetTest}
              className="mt-2 w-full rounded-xl px-3 py-2 text-xs text-muted transition hover:bg-black/5 hover:text-ink"
            >
              Désactiver tous les réglages de test
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium shadow-soft backdrop-blur transition ${
          advent.testActive
            ? 'border-copper/40 bg-[#fbeee6]/95 text-copper'
            : 'border-line bg-paper/90 text-muted hover:text-ink'
        }`}
      >
        {open && <span aria-hidden>✕</span>}
        Mode test{advent.testActive ? ' · actif' : ''}
      </button>
    </div>
  );
}

function StepButton({ children, onClick, label }: { children: ReactNode; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="grid h-7 w-7 place-items-center rounded-full border border-line text-sm transition hover:bg-black/5"
    >
      {children}
    </button>
  );
}
