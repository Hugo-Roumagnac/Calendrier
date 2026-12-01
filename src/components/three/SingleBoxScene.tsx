import { useLayoutEffect } from 'react';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import type { BoxColor } from '../../data/gifts';
import { GiftBox, BOX } from './GiftBox';
import { SoftLights } from './Lights';

function LookAt() {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.lookAt(0, BOX.h * 0.55, 0);
  }, [camera]);
  return null;
}

interface Props {
  day: number;
  color: BoxColor;
  opened: boolean;
  shakeNonce?: number;
  onSelect: (day: number, origin: { x: number; y: number }) => void;
}

/** Vue téléphone : un seul grand coffret, avec une vraie lumière intérieure. */
export function SingleBoxScene({ day, color, opened, shakeNonce, onSelect }: Props) {
  const handle = (d: number, e: ThreeEvent<MouseEvent>) =>
    onSelect(d, { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY });

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      camera={{ position: [0, 1.35, 3.5], fov: 34, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true }}
    >
      <LookAt />
      <SoftLights strength={0.95} />
      <GiftBox
        key={day /* remonte le coffret quand on change de jour */}
        day={day}
        color={color}
        opened={opened}
        shakeNonce={shakeNonce}
        innerLight
        idleSway
        rotationY={-0.38}
        onSelect={handle}
      />
    </Canvas>
  );
}
