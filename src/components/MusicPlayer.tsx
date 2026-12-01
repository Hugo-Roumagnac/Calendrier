import { musicFor, musicTitleFor, toggleMusic, useMusicState } from '../lib/music';

/** Petite ligne « lecture / pause » avec le titre du morceau. Masquée si le fichier est absent. */
export function MusicPlayer({ day }: { day: number }) {
  const { playing, available } = useMusicState();
  if (!musicFor(day) || !available) return null;

  return (
    <div className="mt-6 flex items-center gap-3 rounded-full border border-line px-2 py-1.5">
      <button
        onClick={toggleMusic}
        aria-label={playing ? 'Mettre en pause' : 'Lancer la musique'}
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-pine text-[#F3EBDD] transition hover:bg-[#173a2c]"
      >
        {playing ? (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
            <rect x="2" y="1.5" width="2.6" height="9" rx="0.8" fill="currentColor" />
            <rect x="7.4" y="1.5" width="2.6" height="9" rx="0.8" fill="currentColor" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
            <path d="M3 1.6v8.8a.6.6 0 0 0 .9.5l7-4.4a.6.6 0 0 0 0-1L3.9 1.1a.6.6 0 0 0-.9.5z" fill="currentColor" />
          </svg>
        )}
      </button>
      <span className="truncate text-sm text-muted">{musicTitleFor(day)}</span>
      {playing && (
        <span className="ml-auto mr-2 flex h-3 items-end gap-[2px]" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-[3px] animate-[eq_0.9s_ease-in-out_infinite] rounded-sm bg-gold"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
      )}
    </div>
  );
}
