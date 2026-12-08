import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { celebrate } from '../../lib/celebrate';
import { readJSON, writeJSON } from '../../lib/storage';

const N = 3; // 3 × 3 pièces
const COUNT = N * N;

function shuffled(): number[] {
  let a: number[];
  do {
    a = Array.from({ length: COUNT }, (_, i) => i);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    // au moins la moitié des pièces mal placées, pour que ce soit un vrai puzzle
  } while (a.filter((v, i) => v === i).length > 2);
  return a;
}

const isSolved = (a: number[]) => a.every((v, i) => v === i);

/**
 * Puzzle photo : touche une pièce, puis une autre pour les échanger.
 * Une fois réussi, la photo se recolle et des confettis partent.
 */
export function PuzzleGame({ day, image }: { day: number; image: string }) {
  const key = `advent:game:${day}:solved`;
  const [alreadySolved] = useState(() => readJSON<boolean>(key, false));
  const [tiles, setTiles] = useState<number[]>(() => (alreadySolved ? Array.from({ length: COUNT }, (_, i) => i) : shuffled()));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const solved = useMemo(() => isSolved(tiles), [tiles]);

  useEffect(() => {
    if (solved && moves > 0) {
      writeJSON(key, true);
      const t = window.setTimeout(() => celebrate({ x: 0.5, y: 0.4 }), 250);
      return () => clearTimeout(t);
    }
  }, [solved, moves, key]);

  const tap = (pos: number) => {
    if (solved) return;
    if (selected === null) return setSelected(pos);
    if (selected === pos) return setSelected(null);
    setTiles((t) => {
      const next = [...t];
      [next[selected], next[pos]] = [next[pos], next[selected]];
      return next;
    });
    setMoves((m) => m + 1);
    setSelected(null);
  };

  const restart = () => {
    setTiles(shuffled());
    setMoves(0);
    setSelected(null);
  };

  return (
    <div className="mt-6">
      <div
        className="relative mx-auto grid aspect-square w-full max-w-[320px] overflow-hidden rounded-xl bg-[#e9dfcd] shadow-soft transition-[gap,padding] duration-500"
        style={{
          gridTemplateColumns: `repeat(${N}, 1fr)`,
          gap: solved ? 0 : 3,
          padding: solved ? 0 : 3,
        }}
      >
        {tiles.map((piece, pos) => {
          const col = piece % N;
          const row = Math.floor(piece / N);
          return (
            <motion.button
              key={piece}
              layout
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              onClick={() => tap(pos)}
              aria-label={`Pièce ${pos + 1}`}
              className={`aspect-square w-full touch-manipulation ${solved ? '' : 'rounded-[6px]'} ${
                selected === pos ? 'z-10 ring-[3px] ring-gold ring-offset-1 ring-offset-[#e9dfcd]' : ''
              }`}
              style={{
                backgroundImage: `url(${image})`,
                backgroundSize: `${N * 100}% ${N * 100}%`,
                backgroundPosition: `${(col / (N - 1)) * 100}% ${(row / (N - 1)) * 100}%`,
                scale: selected === pos ? 0.94 : 1,
              }}
            />
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-muted">
        {solved ? (
          <p className="font-serif text-lg text-ink">Bravo bébé, puzzle réussi ❤️</p>
        ) : (
          <p>Touche deux pièces pour les échanger · {moves} coup{moves > 1 ? 's' : ''}</p>
        )}
        <button
          onClick={restart}
          className="shrink-0 rounded-full border border-line px-3 py-1 text-xs text-ink transition hover:border-gold hover:bg-[#fbf3e3]"
        >
          {solved ? 'Rejouer' : 'Mélanger'}
        </button>
      </div>
    </div>
  );
}
