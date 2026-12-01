/** Éclairage chaud (bougie / feu de cheminée) avec un léger contre-jour bleu d'hiver. */
export function SoftLights({ strength = 1 }: { strength?: number }) {
  return (
    <>
      <hemisphereLight args={['#ffe0b0', '#2a3a5c', 1.0 * strength]} />
      <ambientLight color="#ffd9a8" intensity={0.35 * strength} />
      {/* lumière principale chaude */}
      <directionalLight position={[-4, 9, 7]} intensity={2.1 * strength} color="#ffcf94" />
      {/* contre-jour froid, bleu nuit */}
      <directionalLight position={[6, 4, -6]} intensity={0.9 * strength} color="#7fa2dd" />
    </>
  );
}
