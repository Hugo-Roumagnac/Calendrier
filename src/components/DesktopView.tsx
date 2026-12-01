import type { Advent } from '../hooks/useAdvent';
import { GridScene } from './three/GridScene';
import { dayShort, TOTAL_DAYS } from '../lib/dates';
import { APP_TITLE } from '../config';

interface Props {
  advent: Advent;
  shake: { day: number; nonce: number } | null;
  onSelect: (day: number, origin: { x: number; y: number }) => void;
}

/** Vue ordinateur / tablette : la grille complète des 24 coffrets 3D. */
export function DesktopView({ advent, shake, onSelect }: Props) {
  const { currentDay, opened } = advent;
  const dateLabel = currentDay === 0 ? 'Bientôt décembre' : dayShort(currentDay);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1240px] flex-col px-6 py-8 lg:px-10">
      <section className="flex flex-1 flex-col rounded-[28px] border border-line/70 bg-ivory shadow-soft">
        <header className="flex items-end justify-between px-8 pt-9 lg:px-12">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-caps text-copper">
              {dateLabel}
              {advent.testActive && <span className="ml-2 text-muted">· simulation</span>}
            </p>
            <h1 className="mt-1 font-sans text-[30px] font-medium tracking-tight text-ink">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-3 pb-2 text-[11px] tabular-nums text-muted" aria-label="Coffrets ouverts">
            <span>{String(opened.length).padStart(2, '0')}</span>
            <span className="relative h-px w-16 bg-line">
              <span
                className="absolute inset-y-0 left-0 bg-gold transition-all duration-700"
                style={{ width: `${(opened.length / TOTAL_DAYS) * 100}%` }}
              />
            </span>
            <span>{TOTAL_DAYS}</span>
          </div>
        </header>

        <div className="relative mx-2 flex-1 lg:mx-6" style={{ minHeight: 'clamp(520px, 68vh, 780px)' }}>
          <div className="absolute inset-0">
            <GridScene advent={advent} shake={shake} onSelect={onSelect} />
          </div>
        </div>

        <footer className="pb-7 text-center text-[11px] text-muted">
          Un petit moment à découvrir chaque jour
        </footer>
      </section>
    </main>
  );
}
