import * as THREE from 'three';

/**
 * Textures générées en canvas (aucun téléchargement réseau) et mises en cache :
 * une seule instance par numéro / type, partagée par tous les coffrets.
 */

const numberCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(size: number) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')!] as const;
}

function finalize(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Numéro du jour, net, sur fond transparent. */
export function getNumberTexture(day: number, color: string) {
  const key = `${day}-${color}`;
  const cached = numberCache.get(key);
  if (cached) return cached;
  const [c, ctx] = makeCanvas(256);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 132px Inter, "Helvetica Neue", system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(String(day), 128, 136);
  const tex = finalize(c);
  numberCache.set(key, tex);
  return tex;
}

let glowTex: THREE.CanvasTexture | null = null;
/** Lueur dorée chaude au fond de la niche. */
export function getGlowTexture() {
  if (glowTex) return glowTex;
  const [c, ctx] = makeCanvas(256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,236,170,1)');
  g.addColorStop(0.22, 'rgba(250,200,110,0.85)');
  g.addColorStop(0.55, 'rgba(215,150,60,0.35)');
  g.addColorStop(1, 'rgba(160,100,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  glowTex = finalize(c);
  return glowTex;
}

let haloTex: THREE.CanvasTexture | null = null;
/** Halo très doux pour le rayonnement autour du coffret. */
export function getHaloTexture() {
  if (haloTex) return haloTex;
  const [c, ctx] = makeCanvas(128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,140,0.9)');
  g.addColorStop(0.4, 'rgba(240,180,90,0.35)');
  g.addColorStop(1, 'rgba(240,180,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  haloTex = finalize(c);
  return haloTex;
}

let shadowTex: THREE.CanvasTexture | null = null;
/** Ombre de contact floue (bien moins coûteuse qu'une vraie ombre portée × 24). */
export function getShadowTexture() {
  if (shadowTex) return shadowTex;
  const [c, ctx] = makeCanvas(128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
  g.addColorStop(0, 'rgba(70,50,25,0.55)');
  g.addColorStop(0.5, 'rgba(70,50,25,0.22)');
  g.addColorStop(1, 'rgba(70,50,25,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  shadowTex = finalize(c);
  return shadowTex;
}
