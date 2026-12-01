import { ADVENT_YEAR } from '../config';

export const TOTAL_DAYS = 24;

/**
 * Jour de l'Avent "réel" selon l'horloge de l'appareil :
 *  - avant le 1er décembre ADVENT_YEAR → 0 (rien n'est ouvert)
 *  - du 1er au 24 décembre → le jour du mois
 *  - après le 24 décembre → 24 (tout est ouvert)
 */
export function getRealAdventDay(now: Date = new Date()): number {
  const y = now.getFullYear();
  const m = now.getMonth(); // 11 = décembre
  const d = now.getDate();
  if (y < ADVENT_YEAR || (y === ADVENT_YEAR && m < 11)) return 0;
  if (y === ADVENT_YEAR && m === 11) return Math.min(d, TOTAL_DAYS);
  return TOTAL_DAYS;
}

const ORDINALS = [
  'Premier', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix',
  'Onze', 'Douze', 'Treize', 'Quatorze', 'Quinze', 'Seize', 'Dix-sept', 'Dix-huit',
  'Dix-neuf', 'Vingt', 'Vingt et un', 'Vingt-deux', 'Vingt-trois', 'Vingt-quatre',
];

/** "Premier décembre", "Deux décembre"… */
export const dayInWords = (day: number) => `${ORDINALS[day - 1] ?? day} décembre`;

/** "1er décembre", "2 décembre"… */
export const dayShort = (day: number) => `${day === 1 ? '1er' : day} décembre`;

/** "01 · 12" */
export const dayNumeric = (day: number) => `${String(day).padStart(2, '0')} · 12`;

export const lockedMessage = (day: number) =>
  `Patience mon cœur, ce coffret s’ouvrira le ${dayShort(day)}`;

export const clampDay = (day: number) => Math.min(TOTAL_DAYS, Math.max(1, day));
