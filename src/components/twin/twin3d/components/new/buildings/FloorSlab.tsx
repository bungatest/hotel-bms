import { Piece, palette, type Vec } from './primitives'
import { Edges } from '@react-three/drei'

export function FloorSlab({ emphasis }: { emphasis: boolean }) {
  return <Piece at={[0, .09, 0]} size={[9.52, .17, 7.04]} color={emphasis ? palette.ink : palette.darkSlate} />
}

export function StructureMember({ at, size, active, dim }: { at: Vec; size: Vec; active: boolean; dim: boolean }) {
  const shade = active ? '#167c73' : '#4b6072'
  return <mesh position={at}>
    <boxGeometry args={size} />
    <meshBasicMaterial color={shade} transparent opacity={active ? .16 : dim ? .035 : .09} depthWrite={false} />
    <Edges color={shade} threshold={15} transparent opacity={active ? .88 : dim ? .16 : .62} />
  </mesh>
}
