import { useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Advent } from '../hooks/useAdvent';
import { BOX_PALETTE, getGift, gifts } from '../data/gifts';
import { dayInWords, dayNumeric, dayShort, TOTAL_DAYS } from '../lib/dates';
import { RECIPIENT_INITIALS } from '../config';
import { SingleBoxScene } from './three/SingleBoxScene';

interface Props {
  advent: Advent;
  day: number;
  onDayChange: (day: number) => void;
  shake: { day: number; nonce: number } | null;
  onSelect: (day: number, origin: { x: number; y: number }) => void;
}

/** Vue téléphone : un grand coffret central, le mot doux, et une navigation jour par jour. */
export function MobileView({ advent, day, onDayChange, shake, onSelect }: Props) {
  const gift = getGift(day)!;
  const opened = advent.isOpened(day);
  const unlocked = advent.isUnlocked(day);
  const [gridOpen, setGridOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = (d: number) => onDayChange(Math.min(TOTAL_DAYS, Math.max(1, d)));

  const openFromButton = () => {
    const r = buttonRef.current?.getBoundingClientRect();
    onSelect(day, r ? { x: r.left + r.width / 2, y: r.top } : { x: innerWidth / 2, y: innerHeight / 2 });
  };

  const ctaLabel = opened ? 'Relire le mot doux' : unlocked ? 'Ouvrir le cadeau' : `Disponible le ${dayShort(day)}`;

  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col px-5 pb-6 pt-[max(1rem,env(safe-area-inset-top))]">
      {/* Barre du haut */}
      <header className="flex items-center justify-between pt-2">
        <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-[11px] font-medium text-ink">
          {RECIPIENT_INITIALS}
        </span>
        <span className="text-[11px] tabular-nums tracking-wide text-muted">{dayNumeric(day)}</span>
      </header>

      <p className="mt-5 text-center text-[10px] font-medium uppercase tracking-caps text-copper">
        Votre calendrier de l’Avent
      </p>

      {/* Coffret 3D + petit mot (swipe gauche/droite pour changer de jour) */}
      <section
        className="relative mt-1 h-[44dvh] min-h-[300px]"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) go(day + (dx < 0 ? 1 : -1));
        }}
      >
        <SingleBoxScene
          day={day}
          color={gift.color}
          opened={opened}
          shakeNonce={shake?.day === day ? shake.nonce : undefined}
          onSelect={onSelect}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
        <AnimatePresence mode="wait">
          <motion.button
            key={`${day}-${opened}`}
            onClick={openFromButton}
            initial={{ opacity: 0, y: 14, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: -3 }}
            exit={{ opacity: 0, y: 8, rotate: -1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: opened ? 0.35 : 0.1 }}
            className="theme-paper paper-note pointer-events-auto w-[58%] max-w-[230px] px-4 pb-5 pt-4 text-center"
          >
            <span className="block font-serif text-[17px] leading-tight text-ink">
              {opened ? gift.title : 'Un petit mot doux pour aujourd’hui…'}
            </span>
            {!unlocked && <span className="mt-1 block text-[11px] text-muted">encore un peu de patience</span>}
          </motion.button>
        </AnimatePresence>
        </div>
      </section>

      {/* Jour */}
      <div className="mt-8 text-center">
        <p className="text-[10px] font-medium uppercase tracking-caps text-muted">{dayInWords(day)}</p>
        <div className="mt-1 flex items-center justify-center gap-6">
          <ArrowButton label="Jour précédent" disabled={day <= 1} onClick={() => go(day - 1)}>
            ‹
          </ArrowButton>
          <h1 className="min-w-[5ch] font-serif text-[40px] leading-none text-ink">Jour {day}</h1>
          <ArrowButton label="Jour suivant" disabled={day >= TOTAL_DAYS} onClick={() => go(day + 1)}>
            ›
          </ArrowButton>
        </div>
      </div>

      {/* Bouton principal */}
      <div className="mt-6 flex justify-center">
        <motion.button
          ref={buttonRef}
          whileTap={{ scale: 0.97 }}
          onClick={openFromButton}
          className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium shadow-soft transition ${
            unlocked ? 'bg-pine text-[#F3EBDD] hover:bg-[#173a2c]' : 'bg-white/10 text-muted'
          }`}
        >
          {ctaLabel}
          {unlocked && !opened && <span aria-hidden>+</span>}
        </motion.button>
      </div>

      {/* Frise des 24 jours */}
      <nav className="mt-auto pt-8" aria-label="Choisir un jour">
        <div className="relative flex items-center justify-between px-1">
          <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 border-t border-dotted border-gold/60" />
          {gifts.map((g) => {
            const isCurrent = g.day === day;
            const isOpen = advent.isOpened(g.day);
            const isUnlocked = advent.isUnlocked(g.day);
            return (
              <button
                key={g.day}
                onClick={() => go(g.day)}
                aria-label={`Jour ${g.day}`}
                aria-current={isCurrent ? 'date' : undefined}
                className="relative grid h-5 w-[11px] place-items-center"
              >
                <span
                  className={`block rounded-full transition-all ${
                    isCurrent
                      ? 'h-3 w-3 bg-copper ring-4 ring-copper/15'
                      : isOpen
                        ? 'h-1.5 w-1.5 bg-gold'
                        : isUnlocked
                          ? 'h-1.5 w-1.5 bg-ink/40'
                          : 'h-1 w-1 bg-ink/15'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setGridOpen(true)}
          className="mx-auto mt-4 block text-[11px] text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          Voir tous les coffrets
        </button>
      </nav>

      {/* Feuille avec la grille des 24 jours */}
      <AnimatePresence>
        {gridOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex items-end bg-[#2b2117]/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGridOpen(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="w-full rounded-t-[26px] bg-ivory px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-paper"
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
              <p className="mb-4 text-center text-[10px] font-medium uppercase tracking-caps text-copper">Mes Cadeaux</p>
              <div className="grid grid-cols-6 gap-2">
                {gifts.map((g) => {
                  const p = BOX_PALETTE[g.color];
                  const isOpen = advent.isOpened(g.day);
                  const isUnlocked = advent.isUnlocked(g.day);
                  return (
                    <button
                      key={g.day}
                      onClick={() => {
                        go(g.day);
                        setGridOpen(false);
                      }}
                      className={`relative aspect-square rounded-lg text-[11px] font-semibold shadow-sm transition active:scale-95 ${
                        g.day === day ? 'ring-2 ring-copper ring-offset-2 ring-offset-ivory' : ''
                      } ${isUnlocked ? '' : 'opacity-45'}`}
                      style={{ background: isOpen ? 'radial-gradient(circle,#ffe3a3,#c98f3a)' : p.swatch, color: isOpen ? '#4a3417' : p.number }}
                    >
                      {!isOpen && (
                        <span className="absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2" style={{ background: p.ribbon }} />
                      )}
                      <span className="relative">{g.day}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function ArrowButton({
  children,
  onClick,
  disabled,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full text-2xl leading-none text-muted transition enabled:hover:bg-white/10 enabled:hover:text-ink disabled:opacity-25"
    >
      {children}
    </button>
  );
}
