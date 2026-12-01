import { useSyncExternalStore } from 'react';
import { getGift } from '../data/gifts';
import { DEFAULT_MUSIC, DEFAULT_MUSIC_TITLE } from '../config';

/**
 * Lecteur audio unique pour tout le site.
 * Si deux jours ont la même musique, elle continue sans recommencer.
 */

export interface MusicState {
  playing: boolean;
  available: boolean;
}

const MAX_VOLUME = 0.8;
let audio: HTMLAudioElement | null = null;
let state: MusicState = { playing: false, available: true };
let fadeRaf = 0;
const listeners = new Set<() => void>();

function setState(patch: Partial<MusicState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function ensureAudio() {
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.addEventListener('play', () => setState({ playing: true }));
    audio.addEventListener('pause', () => setState({ playing: false }));
    audio.addEventListener('error', () => setState({ available: false, playing: false }));
  }
  return audio;
}

function fadeTo(target: number, ms: number, then?: () => void) {
  const a = audio;
  if (!a) return;
  cancelAnimationFrame(fadeRaf);
  const from = a.volume;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    try {
      a.volume = from + (target - from) * t;
    } catch {
      /* iOS : volume en lecture seule */
    }
    if (t < 1) fadeRaf = requestAnimationFrame(step);
    else then?.();
  };
  fadeRaf = requestAnimationFrame(step);
}

export const musicFor = (day: number) => getGift(day)?.music ?? DEFAULT_MUSIC;
export const musicTitleFor = (day: number) => getGift(day)?.musicTitle ?? DEFAULT_MUSIC_TITLE;

/** À appeler directement dans un clic (exigence des navigateurs mobiles). */
export function playFor(day: number) {
  const src = musicFor(day);
  if (!src) return;
  const a = ensureAudio();
  const absolute = new URL(src, window.location.href).href;
  if (a.src !== absolute) {
    a.src = src;
    setState({ available: true });
  }
  if (!a.paused && a.volume > 0.05) return fadeTo(MAX_VOLUME, 300);
  a.volume = 0;
  a.play()
    .then(() => fadeTo(MAX_VOLUME, 900))
    .catch(() => {
      /* lecture refusée ou fichier absent */
    });
}

export function toggleMusic() {
  const a = audio;
  if (!a) return;
  if (a.paused) {
    a.volume = 0;
    a.play().then(() => fadeTo(MAX_VOLUME, 500)).catch(() => {});
  } else {
    fadeTo(0, 400, () => a.pause());
  }
}

export function stopMusic() {
  if (audio && !audio.paused) fadeTo(0, 700, () => audio?.pause());
}

export function useMusicState(): MusicState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}
