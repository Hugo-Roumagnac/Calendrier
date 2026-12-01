import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { BOX_PALETTE, type BoxColor } from '../../data/gifts';
import { getGlowTexture, getHaloTexture, getNumberTexture, getShadowTexture } from './textures';

/* ------------------------------------------------------------------ */
/*  Dimensions & géométries partagées (créées une seule fois)          */
/* ------------------------------------------------------------------ */

export const BOX = {
  w: 1,
  h: 1.05,
  d: 0.9,
  t: 0.03, // épaisseur des volets / rabats
  wall: 0.035, // épaisseur des parois intérieures
  recess: 0.24, // profondeur de la niche visible à l'ouverture
  ribbon: 0.15,
};

const DOOR_OPEN = 1.95; // ~112°
const FLAP_CLOSED = 0.1;
const FLAP_OPEN = 0.85;

const GEO = {
  body: new THREE.BoxGeometry(BOX.w, BOX.h, BOX.d - BOX.recess),
  door: new THREE.BoxGeometry(BOX.w / 2, BOX.h, BOX.t),
  doorRibbon: new THREE.BoxGeometry(BOX.ribbon / 2, BOX.h + 0.004, BOX.t + 0.012),
  flap: new THREE.BoxGeometry(BOX.w / 2, BOX.t, BOX.d + BOX.t),
  flapRibbon: new THREE.BoxGeometry(BOX.ribbon / 2, BOX.t + 0.012, BOX.d + BOX.t + 0.004),
  wallSide: new THREE.BoxGeometry(BOX.wall, BOX.h, BOX.recess),
  wallTopBottom: new THREE.BoxGeometry(BOX.w, BOX.wall, BOX.recess),
  backRibbon: new THREE.BoxGeometry(BOX.ribbon, BOX.h + 0.004, 0.012),
  plate: new THREE.PlaneGeometry(0.24, 0.24),
  quad: new THREE.PlaneGeometry(1, 1),
};

/* ------------------------------------------------------------------ */
/*  Matériaux partagés par couleur                                     */
/* ------------------------------------------------------------------ */

const outerCache = new Map<BoxColor, { body: THREE.MeshStandardMaterial; ribbon: THREE.MeshStandardMaterial }>();
function getOuterMaterials(color: BoxColor) {
  let m = outerCache.get(color);
  if (!m) {
    const p = BOX_PALETTE[color];
    m = {
      body: new THREE.MeshStandardMaterial({ color: p.body, roughness: 0.88, metalness: 0 }),
      ribbon: new THREE.MeshStandardMaterial({ color: p.ribbon, roughness: 0.55, metalness: 0.25 }),
    };
    outerCache.set(color, m);
  }
  return m;
}

const shadowMat = new THREE.MeshBasicMaterial({
  map: getShadowTexture(),
  transparent: true,
  depthWrite: false,
  opacity: 0.45,
});

/* ------------------------------------------------------------------ */

export interface GiftBoxProps {
  day: number;
  color: BoxColor;
  opened: boolean;
  /** Le coffret du jour : flotte doucement pour attirer l'œil. */
  highlight?: boolean;
  /** Change cette valeur pour déclencher une secousse (coffret verrouillé). */
  shakeNonce?: number;
  /** Ajoute une vraie lumière ponctuelle dans le coffret (vue mobile seulement). */
  innerLight?: boolean;
  /** Léger balancement continu (vue mobile). */
  idleSway?: boolean;
  position?: [number, number, number];
  rotationY?: number;
  onSelect?: (day: number, e: ThreeEvent<MouseEvent>) => void;
}

const noRaycast = () => null;

const easeInOut =(x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

export function GiftBox({
  day,
  color,
  opened,
  highlight = false,
  shakeNonce,
  innerLight = false,
  idleSway = false,
  position = [0, 0, 0],
  rotationY = 0,
  onSelect,
}: GiftBoxProps) {
  const root = useRef<THREE.Group>(null!);
  const leftDoor = useRef<THREE.Group>(null!);
  const rightDoor = useRef<THREE.Group>(null!);
  const leftFlap = useRef<THREE.Group>(null!);
  const rightFlap = useRef<THREE.Group>(null!);
  const light = useRef<THREE.PointLight>(null);

  const progress = useRef(opened ? 1 : 0);
  const hover = useRef(0);
  const hovered = useRef(false);
  const shakeStart = useRef(-1);
  const seed = useMemo(() => day * 1.37, [day]);

  const outer = getOuterMaterials(color);
  const numberColor = BOX_PALETTE[color].number;

  // Matériaux propres à chaque coffret (leur intensité varie avec l'ouverture).
  const mats = useMemo(() => {
    const interior = new THREE.MeshStandardMaterial({
      color: '#4a3417',
      emissive: '#f2b14d',
      emissiveIntensity: 0.1,
      roughness: 0.9,
    });
    const wall = new THREE.MeshStandardMaterial({
      color: '#8a6534',
      emissive: '#e7a548',
      emissiveIntensity: 0.05,
      roughness: 0.9,
    });
    const glow = new THREE.MeshBasicMaterial({
      map: getGlowTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
      toneMapped: false,
    });
    const halo = new THREE.MeshBasicMaterial({
      map: getHaloTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
      toneMapped: false,
    });
    const number = new THREE.MeshBasicMaterial({
      map: getNumberTexture(day, numberColor),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    return { interior, wall, glow, halo, number };
  }, [day, numberColor]);

  useEffect(
    () => () => Object.values(mats).forEach((m) => m.dispose()),
    [mats],
  );

  const bodyMaterials = useMemo(
    // ordre des faces BoxGeometry : +x, -x, +y, -y, +z (avant = intérieur lumineux), -z
    () => [outer.body, outer.body, outer.body, outer.body, mats.interior, outer.body],
    [outer.body, mats.interior],
  );

  useEffect(() => {
    if (shakeNonce) shakeStart.current = performance.now();
  }, [shakeNonce]);

  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = '';
    },
    [],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const delta = Math.min(dt, 0.05);

    // Ouverture (interpolation douce, indépendante du framerate)
    progress.current = THREE.MathUtils.damp(progress.current, opened ? 1 : 0, 3.4, delta);
    const p = easeInOut(THREE.MathUtils.clamp(progress.current, 0, 1));

    leftDoor.current.rotation.y = -p * DOOR_OPEN;
    rightDoor.current.rotation.y = p * DOOR_OPEN;
    const flap = FLAP_CLOSED + (FLAP_OPEN - FLAP_CLOSED) * p;
    leftFlap.current.rotation.z = flap;
    rightFlap.current.rotation.z = -flap;

    const flicker = 1 + Math.sin(t * 2.3 + seed) * 0.06;
    mats.interior.emissiveIntensity = 0.08 + p * 1.25 * flicker;
    mats.wall.emissiveIntensity = 0.04 + p * 0.55 * flicker;
    mats.glow.opacity = p * flicker;
    mats.halo.opacity = p * 0.5 * flicker;
    if (light.current) light.current.intensity = p * 2.2 * flicker;

    // Survol
    hover.current = THREE.MathUtils.damp(hover.current, hovered.current ? 1 : 0, 10, delta);
    const bob = highlight && !opened ? Math.sin(t * 2.2) * 0.035 + 0.035 : 0;
    const s = 1 + hover.current * 0.05;
    root.current.scale.setScalar(s);
    root.current.position.y = position[1] + hover.current * 0.08 + bob;

    // Secousse « pas encore ! »
    let shake = 0;
    if (shakeStart.current > 0) {
      const e = (performance.now() - shakeStart.current) / 1000;
      if (e < 0.6) shake = Math.sin(e * 42) * 0.09 * (1 - e / 0.6);
      else shakeStart.current = -1;
    }
    root.current.rotation.z = shake;
    root.current.rotation.y = rotationY + (idleSway ? Math.sin(t * 0.6) * 0.12 : 0) + shake * 0.6;
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hovered.current = true;
    if (onSelect) document.body.style.cursor = 'pointer';
  };
  const handleOut = () => {
    hovered.current = false;
    document.body.style.cursor = '';
  };
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect?.(day, e);
  };

  const { w, h, d, t, recess, ribbon, wall } = BOX;
  const front = d / 2;
  const recessBack = front - recess;

  return (
    <group ref={root} position={position} onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
      {/* Tout le coffret repose sur le sol (y = 0) */}
      <group position={[0, h / 2, 0]}>
        {/* Corps (la face avant est le fond lumineux de la niche) */}
        <mesh geometry={GEO.body} material={bodyMaterials} position={[0, 0, -recess / 2]} />

        {/* Parois de la niche */}
        <mesh geometry={GEO.wallSide} material={mats.wall} position={[-w / 2 + wall / 2, 0, front - recess / 2]} />
        <mesh geometry={GEO.wallSide} material={mats.wall} position={[w / 2 - wall / 2, 0, front - recess / 2]} />
        <mesh geometry={GEO.wallTopBottom} material={mats.wall} position={[0, h / 2 - wall / 2, front - recess / 2]} />
        <mesh geometry={GEO.wallTopBottom} material={mats.wall} position={[0, -h / 2 + wall / 2, front - recess / 2]} />

        {/* Lueur au fond de la niche */}
        <mesh geometry={GEO.quad} material={mats.glow} position={[0, 0, recessBack + 0.01]} scale={[w * 0.92, h * 0.92, 1]} raycast={noRaycast} />
        {/* Halo qui déborde légèrement du coffret (ne capte pas les clics) */}
        <mesh geometry={GEO.quad} material={mats.halo} position={[0, 0.02, front + 0.06]} scale={[w * 2.1, h * 2.1, 1]} raycast={noRaycast} />
        {innerLight && <pointLight ref={light} position={[0, 0, front + 0.1]} color="#ffc773" distance={3.2} decay={2} intensity={0} />}

        {/* Ruban à l'arrière */}
        <mesh geometry={GEO.backRibbon} material={outer.ribbon} position={[0, 0, -d / 2 - 0.004]} />

        {/* Volet gauche (charnière sur le bord gauche) */}
        <group ref={leftDoor} position={[-w / 2, 0, front + t / 2]}>
          <mesh geometry={GEO.door} material={outer.body} position={[w / 4, 0, 0]} />
          <mesh geometry={GEO.doorRibbon} material={outer.ribbon} position={[w / 2 - ribbon / 4, 0, 0]} />
          <mesh geometry={GEO.plate} material={mats.number} position={[0.14, -h / 2 + 0.17, t / 2 + 0.002]} />
        </group>

        {/* Volet droit (charnière sur le bord droit) */}
        <group ref={rightDoor} position={[w / 2, 0, front + t / 2]}>
          <mesh geometry={GEO.door} material={outer.body} position={[-w / 4, 0, 0]} />
          <mesh geometry={GEO.doorRibbon} material={outer.ribbon} position={[-w / 2 + ribbon / 4, 0, 0]} />
        </group>

        {/* Rabats du dessus (légèrement entrouverts, comme un carton) */}
        <group ref={leftFlap} position={[-w / 2, h / 2 + t / 2, t / 2]}>
          <mesh geometry={GEO.flap} material={outer.body} position={[w / 4, 0, 0]} />
          <mesh geometry={GEO.flapRibbon} material={outer.ribbon} position={[w / 2 - ribbon / 4, 0, 0]} />
        </group>
        <group ref={rightFlap} position={[w / 2, h / 2 + t / 2, t / 2]}>
          <mesh geometry={GEO.flap} material={outer.body} position={[-w / 4, 0, 0]} />
          <mesh geometry={GEO.flapRibbon} material={outer.ribbon} position={[-w / 2 + ribbon / 4, 0, 0]} />
        </group>
      </group>

      {/* Ombre de contact */}
      <mesh
        geometry={GEO.quad}
        material={shadowMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.04, 0.002, 0.08]}
        scale={[1.9, 1.7, 1]}
        raycast={noRaycast}
      />
    </group>
  );
}
