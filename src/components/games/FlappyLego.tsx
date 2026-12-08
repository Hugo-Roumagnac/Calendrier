import { useCallback, useEffect, useRef, useState } from 'react';
import { celebrate } from '../../lib/celebrate';
import { readJSON, writeJSON } from '../../lib/storage';

/**
 * Flappy Bird version LEGO : l'oiseau est une brique jaune, les tuyaux sont des piles de briques.
 * Touche l'écran / clique / barre d'espace pour voler.
 */

const W = 320;
const H = 440;
const GROUND = 44; // hauteur de la plaque de base en bas
const GRAVITY = 1500; // px/s²
const FLAP = -420; // px/s
const SPEED = 130; // px/s
const PIPE_W = 58;
const GAP = 150;
const SPACING = 180;
const BRICK_H = 22;
const BIRD_X = 86;
const BIRD_W = 38;
const BIRD_H = 28;
const BEST_KEY = 'advent:game:flappy:best';

const BRICK_COLORS = ['#D01012', '#0055BF', '#00852B', '#F2CD37', '#FE8A18'];

type Phase = 'ready' | 'playing' | 'over';
interface Pipe {
  x: number;
  gapY: number; // haut de l'ouverture
  passed: boolean;
  seed: number;
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Une brique LEGO vue de face, avec ses tenons sur le dessus. */
function brick(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, studs = true) {
  const studW = 10;
  const studH = 5;
  if (studs) {
    const count = Math.max(1, Math.round(w / 16));
    const step = w / count;
    for (let i = 0; i < count; i++) {
      const sx = x + step * i + step / 2 - studW / 2;
      ctx.fillStyle = shade(color, -25);
      ctx.fillRect(sx, y - studH, studW, studH);
      ctx.fillStyle = shade(color, 30);
      ctx.fillRect(sx + 2, y - studH + 1, 3, studH - 1);
    }
  }
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 2);
  ctx.fill();
  ctx.fillStyle = shade(color, 35);
  ctx.fillRect(x + 2, y + 2, w - 4, 3);
  ctx.fillStyle = shade(color, -40);
  ctx.fillRect(x, y + h - 3, w, 3);
  ctx.strokeStyle = shade(color, -60);
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 2);
  ctx.stroke();
}

function drawPipe(ctx: CanvasRenderingContext2D, p: Pipe) {
  const bottomTop = p.gapY + GAP;
  const groundY = H - GROUND;
  // tuyau du haut : briques empilées depuis le plafond
  let i = 0;
  for (let y = p.gapY - BRICK_H; y > -BRICK_H; y -= BRICK_H, i++) {
    const c = BRICK_COLORS[(p.seed + i) % BRICK_COLORS.length];
    brick(ctx, p.x, y, PIPE_W, BRICK_H, c, false);
  }
  // rebord plus large au bout
  brick(ctx, p.x - 5, p.gapY - BRICK_H, PIPE_W + 10, BRICK_H, BRICK_COLORS[p.seed % BRICK_COLORS.length], false);
  // tuyau du bas : posé sur la plaque, tenons visibles
  i = 0;
  for (let y = groundY - BRICK_H; y > bottomTop - BRICK_H; y -= BRICK_H, i++) {
    const c = BRICK_COLORS[(p.seed + 2 + i) % BRICK_COLORS.length];
    brick(ctx, p.x, y, PIPE_W, BRICK_H, c, false);
  }
  brick(ctx, p.x - 5, bottomTop, PIPE_W + 10, BRICK_H, BRICK_COLORS[(p.seed + 1) % BRICK_COLORS.length], true);
}

function drawBird(ctx: CanvasRenderingContext2D, y: number, vy: number, wingUp: boolean) {
  ctx.save();
  ctx.translate(BIRD_X + BIRD_W / 2, y + BIRD_H / 2);
  ctx.rotate(Math.max(-0.45, Math.min(1.1, vy / 600)));
  const x = -BIRD_W / 2;
  const top = -BIRD_H / 2;
  brick(ctx, x, top, BIRD_W, BIRD_H, '#F2CD37', true);
  // aile (petite plaque orange)
  ctx.fillStyle = '#FE8A18';
  roundRect(ctx, x + 4, top + (wingUp ? 8 : 14), 15, 8, 2);
  ctx.fill();
  // œil
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + BIRD_W - 10, top + 9, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.arc(x + BIRD_W - 8.5, top + 9, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // bec (brique pente rouge)
  ctx.fillStyle = '#D01012';
  ctx.beginPath();
  ctx.moveTo(x + BIRD_W - 2, top + 14);
  ctx.lineTo(x + BIRD_W + 10, top + 18);
  ctx.lineTo(x + BIRD_W - 2, top + 23);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, offset: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7cc4ee');
  g.addColorStop(1, '#cdeefc');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // nuages en briques blanches qui défilent lentement
  const clouds = [
    [30, 70, 64],
    [190, 120, 48],
    [120, 210, 56],
    [260, 40, 40],
  ];
  for (const [cx, cy, cw] of clouds) {
    const x = ((cx - offset * 0.2) % (W + 80) + W + 80) % (W + 80) - 80;
    brick(ctx, x, cy, cw, 14, '#ffffff', true);
    brick(ctx, x + 12, cy - 14 + 0, cw - 24, 14, '#f4f8fb', true);
  }
}

function drawGround(ctx: CanvasRenderingContext2D, offset: number) {
  const y = H - GROUND;
  ctx.fillStyle = '#00852B';
  ctx.fillRect(0, y, W, GROUND);
  ctx.fillStyle = shade('#00852B', 30);
  ctx.fillRect(0, y, W, 3);
  // tenons de la plaque de base
  const step = 16;
  const shift = offset % step;
  for (let x = -shift; x < W + step; x += step) {
    for (let row = 0; row < 2; row++) {
      const sy = y + 10 + row * 16;
      ctx.fillStyle = shade('#00852B', -25);
      ctx.beginPath();
      ctx.arc(x + 8, sy + 1.5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shade('#00852B', 25);
      ctx.beginPath();
      ctx.arc(x + 8, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function centerText(ctx: CanvasRenderingContext2D, text: string, y: number, size: number) {
  ctx.font = `800 ${size}px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 5;
  ctx.strokeStyle = '#1b1b1b';
  ctx.strokeText(text, W / 2, y);
  ctx.fillStyle = '#fff';
  ctx.fillText(text, W / 2, y);
}

export function FlappyLego() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [best, setBest] = useState(() => readJSON<number>(BEST_KEY, 0));
  const bestRef = useRef(best);

  const game = useRef({
    phase: 'ready' as Phase,
    y: H / 2 - 40,
    vy: 0,
    pipes: [] as Pipe[],
    score: 0,
    offset: 0,
    t: 0,
    overAt: 0,
  });

  const reset = () => {
    const g = game.current;
    g.phase = 'ready';
    g.y = H / 2 - 40;
    g.vy = 0;
    g.pipes = [];
    g.score = 0;
  };

  const flap = useCallback(() => {
    const g = game.current;
    if (g.phase === 'over') {
      if (performance.now() - g.overAt < 600) return; // évite de relancer par accident
      reset();
      return;
    }
    if (g.phase === 'ready') {
      g.phase = 'playing';
      g.pipes = [{ x: W + 40, gapY: 110 + Math.random() * 140, passed: false, seed: 0 }];
    }
    g.vy = FLAP;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let last = performance.now();

    const die = () => {
      const g = game.current;
      g.phase = 'over';
      g.overAt = performance.now();
      if (g.score > bestRef.current) {
        bestRef.current = g.score;
        setBest(g.score);
        writeJSON(BEST_KEY, g.score);
        if (g.score >= 3) celebrate({ x: 0.5, y: 0.35 });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const g = game.current;
      g.t += dt;

      if (g.phase !== 'over') g.offset += SPEED * dt;

      if (g.phase === 'ready') {
        g.y = H / 2 - 40 + Math.sin(g.t * 4) * 6;
      } else if (g.phase === 'playing') {
        g.vy += GRAVITY * dt;
        g.y += g.vy * dt;
        for (const p of g.pipes) {
          p.x -= SPEED * dt;
          if (!p.passed && p.x + PIPE_W < BIRD_X) {
            p.passed = true;
            g.score += 1;
          }
        }
        const lastPipe = g.pipes[g.pipes.length - 1];
        if (lastPipe && lastPipe.x < W - SPACING) {
          g.pipes.push({ x: W + 10, gapY: 70 + Math.random() * (H - GROUND - GAP - 120), passed: false, seed: lastPipe.seed + 1 });
        }
        g.pipes = g.pipes.filter((p) => p.x > -PIPE_W - 20);

        // collisions (boîte légèrement réduite pour être gentil)
        const bx = BIRD_X + 4;
        const by = g.y + 4;
        const bw = BIRD_W - 8;
        const bh = BIRD_H - 6;
        if (by + bh >= H - GROUND) {
          g.y = H - GROUND - BIRD_H;
          die();
        } else if (by < -20) {
          g.y = -20;
          g.vy = 0;
        }
        for (const p of g.pipes) {
          const px = p.x - 5;
          const pw = PIPE_W + 10;
          if (bx + bw > px && bx < px + pw && (by < p.gapY || by + bh > p.gapY + GAP)) {
            die();
            break;
          }
        }
      } else if (g.phase === 'over') {
        // l'oiseau tombe jusqu'au sol
        if (g.y < H - GROUND - BIRD_H) {
          g.vy += GRAVITY * dt;
          g.y = Math.min(H - GROUND - BIRD_H, g.y + g.vy * dt);
        }
      }

      drawBackground(ctx, g.offset);
      for (const p of g.pipes) drawPipe(ctx, p);
      drawGround(ctx, g.offset);
      drawBird(ctx, g.y, g.phase === 'ready' ? 0 : g.vy, Math.floor(g.t * 10) % 2 === 0);

      if (g.phase === 'playing') {
        centerText(ctx, String(g.score), 62, 42);
      } else if (g.phase === 'ready') {
        centerText(ctx, 'Flappy LEGO', 96, 32);
        centerText(ctx, 'Touche pour voler', H - GROUND - 70, 18);
        if (bestRef.current > 0) centerText(ctx, `Record : ${bestRef.current}`, H - GROUND - 40, 15);
      } else {
        centerText(ctx, 'Perdu !', 120, 38);
        centerText(ctx, `Score : ${g.score}`, 170, 22);
        centerText(ctx, `Record : ${bestRef.current}`, 200, 18);
        if (performance.now() - g.overAt > 600) centerText(ctx, 'Touche pour rejouer', 260, 17);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flap]);

  return (
    <div className="mt-6">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          e.preventDefault();
          flap();
        }}
        className="mx-auto block w-full max-w-[320px] cursor-pointer touch-none select-none rounded-xl shadow-soft"
        style={{ aspectRatio: `${W} / ${H}` }}
        aria-label="Jeu Flappy LEGO : touche l’écran pour faire voler la brique"
      />
      <p className="mt-2 text-center text-xs text-muted">
        Touche, clique ou espace · Record : {best}
      </p>
    </div>
  );
}
