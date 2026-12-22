import { palette, type Vec } from './constants';

export function Piece({
  at,
  size,
  color,
  glassPane = false,
}: {
  at: Vec;
  size: Vec;
  color: string;
  glassPane?: boolean;
}) {
  return (
    <mesh position={at} castShadow={!glassPane} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={glassPane ? 0.2 : 0.79}
        metalness={glassPane ? 0.26 : 0}
        emissive={glassPane ? color : '#000000'}
        emissiveIntensity={glassPane ? 0.15 : 0}
      />
    </mesh>
  );
}

export function Planter({ at }: { at: Vec }) {
  return (
    <group position={at}>
      <Piece at={[0, 0.17, 0]} size={[0.52, 0.34, 0.45]} color={palette.stone} />
      {([
        [-0.16, 0.53, 0.04],
        [0.14, 0.62, -0.06],
        [0, 0.73, 0],
      ] as Vec[]).map((p, i) => (
        <mesh key={i} position={p} scale={[0.21, 0.31, 0.19]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial
            color={i === 1 ? '#647565' : '#829176'}
            roughness={0.95}
          />
        </mesh>
      ))}
    </group>
  );
}
