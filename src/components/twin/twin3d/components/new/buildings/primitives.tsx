export type Vec = [number, number, number]
export const roomLevels = [2.95, 5.9, 8.85, 11.8, 14.75]
export const roofLevel = 17.7
export const palette = {
  ink: '#2d3643',
  slate: '#737f8a',
  darkSlate: '#566371',
  timber: '#744e3c',
  terracotta: '#b7755f',
  cream: '#e6d7c3',
  stone: '#adb0b2',
}

export function Piece({ at, size, color, glassPane = false }: {
  at: Vec; size: Vec; color: string; glassPane?: boolean
}) {
  return <mesh position={at} castShadow={!glassPane} receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={glassPane ? .20 : .79} metalness={glassPane ? .26 : 0}
      emissive={glassPane ? color : '#000000'} emissiveIntensity={glassPane ? .15 : 0} />
  </mesh>
}

export function Planter({ at }: { at: Vec }) {
  return <group position={at}>
    <Piece at={[0, .17, 0]} size={[.52, .34, .45]} color={palette.stone} />
    {([[-.16, .53, .04], [.14, .62, -.06], [0, .73, 0]] as Vec[]).map((p, i) =>
      <mesh key={i} position={p} scale={[.21, .31, .19]} castShadow>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={i === 1 ? '#647565' : '#829176'} roughness={.95} />
      </mesh>)}
  </group>
}
