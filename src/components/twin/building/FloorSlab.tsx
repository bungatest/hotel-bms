import { Edges } from '@react-three/drei';
import { palette, type Vec } from './constants';
import { Piece } from './primitives';

export function FloorSlab({ emphasis }: { emphasis: boolean }) {
  return (
    <Piece
      at={[0, 0.09, 0]}
      size={[9.52, 0.17, 7.04]}
      color={emphasis ? palette.ink : palette.darkSlate}
    />
  );
}

export function StructureMember({
  at,
  size,
  active,
  dim,
}: {
  at: Vec;
  size: Vec;
  active: boolean;
  dim: boolean;
}) {
  const shade = active ? '#F26A0F' : '#4b6072';
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshBasicMaterial
        color={shade}
        transparent
        opacity={active ? 0.16 : dim ? 0.035 : 0.09}
        depthWrite={false}
      />
      <Edges
        color={shade}
        threshold={15}
        transparent
        opacity={active ? 0.88 : dim ? 0.16 : 0.62}
      />
    </mesh>
  );
}
