/** Éclairage doux et chaud, sans HDR externe (aucun téléchargement). */
export function SoftLights({ strength = 1 }: { strength?: number }) {
  return (
    <>
      <hemisphereLight args={['#fff8ec', '#d6c3a2', 1.1 * strength]} />
      <ambientLight color="#fff1dc" intensity={0.45 * strength} />
      <directionalLight position={[-4, 9, 7]} intensity={1.9 * strength} color="#fff4e2" />
      <directionalLight position={[6, 3, -3]} intensity={0.4 * strength} color="#ffe4c0" />
    </>
  );
}
