import confetti from 'canvas-confetti';

const COLORS = ['#C9A35E', '#E8D3A2', '#1F4A39', '#B0432E', '#FFF8EC'];

/** Petite pluie de confettis élégante. `origin` en coordonnées normalisées (0→1). */
export function celebrate(origin: { x: number; y: number } = { x: 0.5, y: 0.5 }) {
  const base = {
    origin,
    colors: COLORS,
    disableForReducedMotion: true,
    ticks: 200,
    gravity: 0.85,
    scalar: 0.8,
    zIndex: 60,
  };
  confetti({ ...base, particleCount: 55, spread: 62, startVelocity: 28 });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 25, spread: 100, startVelocity: 18, shapes: ['circle'], scalar: 0.6 });
  }, 160);
}

/** Convertit une position écran (px) en origine normalisée pour canvas-confetti. */
export const originFromClient = (x: number, y: number) => ({
  x: x / window.innerWidth,
  y: y / window.innerHeight,
});
