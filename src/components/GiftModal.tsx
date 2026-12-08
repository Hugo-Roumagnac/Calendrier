import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getGift } from '../data/gifts';
import { TOTAL_DAYS } from '../lib/dates';
import { MusicPlayer } from './MusicPlayer';
import { StickerInCard } from './Sticker';
import { PuzzleGame } from './games/PuzzleGame';
import { FlappyLego } from './games/FlappyLego';

interface Props {
  day: number | null;
  canGoTo: (day: number) => boolean;
  onClose: () => void;
  onNavigate: (day: number) => void;
}

/** Carte « papier » avec le mot doux du jour. */
export function GiftModal({ day, canGoTo, onClose, onNavigate }: Props) {
  const gift = day ? getGift(day) : undefined;

  useEffect(() => {
    if (!day) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && day < TOTAL_DAYS && canGoTo(day + 1)) onNavigate(day + 1);
      if (e.key === 'ArrowLeft' && day > 1) onNavigate(day - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [day, canGoTo, onClose, onNavigate]);

  const hasPrev = !!day && day > 1;
  const hasNext = !!day && day < TOTAL_DAYS && canGoTo(day + 1);

  return (
    <AnimatePresence>
      {gift && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2b2117]/35 p-3 backdrop-blur-[3px] sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.article
            key={gift.day}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gift-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, rotate: -2, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotate: -0.6, scale: 1 }}
            exit={{ opacity: 0, y: 30, rotate: 1, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="theme-paper paper-card relative max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-[22px] px-7 pb-6 pt-8 shadow-paper sm:px-9"
          >
            <button
              onClick={onClose}
              aria-label="Fermer"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-ink"
            >
              ✕
            </button>

            <StickerInCard day={gift.day} />

            <h2 id="gift-title" className="mb-6 font-serif text-[34px] leading-none text-ink">
              Jour {gift.day}
            </h2>

            {gift.imageUrl && (
              <img
                src={gift.imageUrl}
                alt=""
                className="mb-5 w-full rounded-xl object-cover shadow-soft"
                loading="lazy"
              />
            )}

            <p className="whitespace-pre-line font-serif text-[21px] leading-snug text-ink">{gift.message}</p>

            {gift.game === 'puzzle' && gift.puzzleImage && <PuzzleGame day={gift.day} image={gift.puzzleImage} />}
            {gift.game === 'flappy' && <FlappyLego />}

            <MusicPlayer day={gift.day} />

            {gift.coupon && (
              <div className="mt-6 rounded-xl border border-dashed border-gold/70 bg-[#fbf3e3] px-5 py-4 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-caps text-gold">Bon cadeau</p>
                <p className="mt-1 font-serif text-lg text-ink">{gift.coupon}</p>
              </div>
            )}

            {gift.link && (
              <a
                href={gift.link}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink transition hover:border-gold hover:bg-[#fbf3e3]"
              >
                {gift.linkLabel ?? 'Ouvrir le lien'} <span aria-hidden>→</span>
              </a>
            )}


            <div className="mt-7 flex items-center justify-between gap-2 border-t border-line pt-4 text-sm">
              <button
                disabled={!hasPrev}
                onClick={() => hasPrev && onNavigate(gift.day - 1)}
                className="rounded-full px-3 py-2 text-muted transition enabled:hover:bg-black/5 enabled:hover:text-ink disabled:opacity-30"
              >
                ← Veille
              </button>
              <button
                onClick={onClose}
                className="rounded-full bg-pine px-5 py-2 font-medium text-[#F3EBDD] transition hover:bg-[#173a2c]"
              >
                Fermer
              </button>
              <button
                disabled={!hasNext}
                onClick={() => hasNext && onNavigate(gift.day + 1)}
                title={hasNext ? undefined : 'Le prochain coffret n’est pas encore disponible'}
                className="rounded-full px-3 py-2 text-muted transition enabled:hover:bg-black/5 enabled:hover:text-ink disabled:opacity-30"
              >
                Lendemain →
              </button>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
