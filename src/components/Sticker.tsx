import { motion } from 'framer-motion';
import { stickerFor } from '../data/gifts';
import { useMediaQuery } from '../hooks/useMediaQuery';

const SIZE = 168;

/**
 * Le sticker jaillit du coffret cliqué et monte au-dessus.
 * Grâce au layoutId partagé, il glisse ensuite jusqu'à sa place dans la carte.
 */
export function StickerFlight({ flight }: { flight: { day: number; x: number; y: number } | null }) {
  const src = flight ? stickerFor(flight.day) : undefined;
  if (!flight || !src) return null;
  const targetX = window.innerWidth / 2 - SIZE / 2;
  const targetY = window.innerHeight * 0.22 - SIZE / 2;

  return (
    <motion.img
      key={flight.day}
      layoutId={`sticker-${flight.day}`}
      src={src}
      alt=""
      draggable={false}
      className="pointer-events-none fixed left-0 top-0 z-[58] drop-shadow-[0_14px_22px_rgba(0,0,0,0.45)]"
      style={{ width: SIZE, height: SIZE }}
      initial={{ x: flight.x - SIZE / 2, y: flight.y - SIZE / 2, scale: 0.15, rotate: -30, opacity: 0 }}
      animate={{ x: targetX, y: targetY, scale: 1, rotate: -7, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 170, damping: 14, mass: 0.9 }}
    />
  );
}

/** Le sticker posé dans la carte : appui long (téléphone) ou clic droit (ordinateur) pour l'enregistrer. */
export function StickerInCard({ day }: { day: number }) {
  const src = stickerFor(day);
  const touch = useMediaQuery('(pointer: coarse)');
  if (!src) return null;

  return (
    <div className="mb-6 flex flex-col items-center">
      <motion.img
        layoutId={`sticker-${day}`}
        src={src}
        alt={`Sticker du jour ${day}`}
        className="sticker-save h-40 w-40 drop-shadow-[0_10px_16px_rgba(60,45,20,0.35)]"
        initial={{ scale: 0.6, rotate: -20 }}
        animate={{ scale: 1, rotate: -7, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 15 }}
      />
      <p className="mt-3 text-xs text-muted">
        {touch ? 'Appuie longtemps sur le sticker pour le garder' : 'Clic droit sur le sticker pour l’enregistrer'}
      </p>
    </div>
  );
}
