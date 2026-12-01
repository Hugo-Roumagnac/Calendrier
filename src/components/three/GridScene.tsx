import { useLayoutEffect } from 'react';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import * as THREE from 'three';
import { gifts } from '../../data/gifts';
import type { Advent } from '../../hooks/useAdvent';
import { GiftBox, BOX } from './GiftBox';
import { SoftLights } from './Lights';

/**
 * Les 24 coffrets posés sur un « sol » et vus par une caméra orthographique
 * légèrement plongeante : tous les coffrets ont la même taille à l'écran,
 * comme sur la maquette. Un seul <Canvas> (un seul contexte WebGL).
 */

const PHI = THREE.MathUtils.degToRad(17); // inclinaison de la caméra
const SP_X = 1.78; // écart horizontal entre coffrets
const ROW_PROJ = 1.9; // écart vertical *à l'écran* entre deux rangées
const SP_Z = ROW_PROJ / Math.sin(PHI); // écart en profondeur correspondant

function useLayout() {
  const size = useThree((s) => s.size);
  const cols = size.width / size.height >= 1.3 ? 6 : 4;
  const rows = Math.ceil(gifts.length / cols);
  return { cols, rows, size };
}

function FitCamera({ cols, rows }: { cols: number; rows: number }) {
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera;
  const size = useThree((s) => s.size);

  useLayoutEffect(() => {
    const gridW = (cols - 1) * SP_X + 1.55;
    const gridH = (rows - 1) * ROW_PROJ + 1.85;
    camera.zoom = Math.min(size.width / (gridW * 1.04), size.height / (gridH * 1.06));
    const dist = 60;
    const target = new THREE.Vector3(0, BOX.h * 0.62, 0);
    camera.position.set(0, target.y + Math.sin(PHI) * dist, Math.cos(PHI) * dist);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, cols, rows]);

  return null;
}

interface Props {
  advent: Advent;
  shake: { day: number; nonce: number } | null;
  onSelect: (day: number, origin: { x: number; y: number }) => void;
}

function Boxes({ advent, shake, onSelect }: Props) {
  const { cols, rows } = useLayout();
  const todayHighlight = advent.test.unlockAll ? -1 : advent.currentDay;

  const handle = (day: number, e: ThreeEvent<MouseEvent>) => {
    onSelect(day, { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY });
  };

  return (
    <>
      <FitCamera cols={cols} rows={rows} />
      {gifts.map((g, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = (col - (cols - 1) / 2) * SP_X;
        const z = (row - (rows - 1) / 2) * SP_Z;
        return (
          <GiftBox
            key={g.day}
            day={g.day}
            color={g.color}
            opened={advent.isOpened(g.day)}
            highlight={g.day === todayHighlight}
            shakeNonce={shake?.day === g.day ? shake.nonce : undefined}
            position={[x, 0, z]}
            rotationY={-0.2}
            onSelect={handle}
          />
        );
      })}
    </>
  );
}

export function GridScene(props: Props) {
  return (
    <Canvas
      orthographic
      flat
      dpr={[1, 2]}
      camera={{ position: [0, 20, 60], zoom: 60, near: 0.1, far: 400 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => (document.body.style.cursor = '')}
    >
      <SoftLights />
      <Boxes {...props} />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  );
}
