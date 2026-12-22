import { memo, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import type { Group } from 'three';
import { EQUIPMENT_STATUS_STYLES } from '../../config/statusStyles';
import { useBmsStore } from '../../store/useBmsStore';
import type { EquipmentMeta, EquipmentType } from '../../types/bms';

type V3 = [number, number, number];

function Block({
  size,
  at,
  shade,
  alpha = 1,
  edge,
  glow = 0,
}: {
  size: V3;
  at: V3;
  shade: string;
  alpha?: number;
  edge?: string;
  glow?: number;
}) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={shade}
        emissive={shade}
        emissiveIntensity={glow}
        roughness={0.68}
        transparent={alpha < 1}
        opacity={alpha}
        depthWrite={alpha >= 1}
      />
      {edge && (
        <Edges
          color={edge}
          threshold={16}
          transparent
          opacity={alpha < 1 ? Math.min(0.62, alpha * 2.1) : 0.78}
        />
      )}
    </mesh>
  );
}

function Cylinder({
  at,
  radius,
  lower = radius,
  height,
  shade,
  rotation,
  segments = 24,
  glow = 0,
  alpha = 1,
}: {
  at: V3;
  radius: number;
  lower?: number;
  height: number;
  shade: string;
  rotation?: V3;
  segments?: number;
  glow?: number;
  alpha?: number;
}) {
  return (
    <mesh position={at} rotation={rotation}>
      <cylinderGeometry args={[radius, lower, height, segments]} />
      <meshStandardMaterial
        color={shade}
        emissive={shade}
        emissiveIntensity={glow}
        roughness={0.62}
        transparent={alpha < 1}
        opacity={alpha}
        depthWrite={alpha >= 1}
      />
    </mesh>
  );
}

const BOUNDS: Record<EquipmentType, V3> = {
  pump: [1.92, 1.19, 1.09],
  'water-tank': [2.4, 1.58, 2.4],
  mdp: [1.28, 1.71, 0.9],
  sdp: [1.28, 1.71, 0.9],
  'power-meter': [1.05, 1.38, 0.72],
  generator: [2.82, 1.66, 1.32],
  hvac: [2.04, 1.04, 0.85],
  chiller: [3.38, 1.68, 1.73],
  'cooling-tower': [2.38, 1.72, 2.06],
  'solar-pv': [3.95, 1.05, 2.35],
};

interface EquipmentMeshProps {
  readonly meta: EquipmentMeta;
  readonly position: V3;
  readonly isHighlighted: boolean;
  readonly isDimmed: boolean;
  readonly isSelected: boolean;
  readonly onSelect: (equipmentId: string) => void;
  readonly onHover: (equipmentId: string, inside: boolean) => void;
}

export const EquipmentMesh = memo(function EquipmentMesh({
  meta,
  position,
  isHighlighted,
  isDimmed,
  isSelected,
  onSelect,
  onHover,
}: EquipmentMeshProps) {
  // Subscribe ONLY to status so numeric ticks don't re-render 3D geometry.
  const status = useBmsStore(
    (state) => state.equipment[meta.id]?.status ?? 'offline',
  );
  const { gl } = useThree();
  const rotorRef = useRef<Group | null>(null);

  useEffect(
    () => () => {
      gl.domElement.style.cursor = '';
    },
    [gl],
  );

  useFrame((_state, delta) => {
    const rotor = rotorRef.current;
    if (!rotor) return;
    const store = useBmsStore.getState();
    const currentStatus = store.equipment[meta.id]?.status ?? 'offline';
    if (store.isRunning && (currentStatus === 'normal' || currentStatus === 'warning')) {
      const rate = currentStatus === 'normal' ? 4.2 : 1.7;
      rotor.rotation.x += delta * rate * store.speedMultiplier;
    }
  });

  const color = EQUIPMENT_STATUS_STYLES[status].hex;
  const accent = isDimmed ? '#aecbd0' : color;
  const dark = isDimmed ? '#99b6bc' : '#315b63';
  const silver = isDimmed ? '#c3d7d9' : '#b7d3d7';
  const alpha = isDimmed ? 0.35 : 1;
  const side: V3 = [0, 0, Math.PI / 2];
  const front: V3 = [Math.PI / 2, 0, 0];
  const glow = isDimmed ? 0 : isHighlighted || isSelected ? 0.32 : status === 'critical' ? 0.38 : 0.16;
  const colored = { shade: accent, glow, alpha };
  const cabinet = { ...colored, edge: dark };
  const size = BOUNDS[meta.type];

  const fan = (at: V3, radius: number, rotation?: V3) => (
    <group>
      <Cylinder at={at} radius={radius} height={0.07} shade={dark} rotation={rotation} alpha={alpha} />
      <Cylinder
        at={[at[0], at[1] + (rotation ? 0 : 0.05), at[2] + (rotation ? 0.05 : 0)]}
        radius={radius * 0.45}
        height={0.08}
        {...colored}
        rotation={rotation}
      />
    </group>
  );

  const renderPlant = () => {
    switch (meta.type) {
      case 'pump':
        return (
          <>
            <Block size={[1.73, 0.21, 0.87]} at={[0, 0.15, 0]} shade={dark} edge={dark} alpha={alpha} />
            <Cylinder at={[-0.19, 0.58, 0]} radius={0.36} height={0.85} rotation={side} {...colored} />
            {[-0.5, -0.32, -0.13, 0.06].map((x) => (
              <Cylinder key={x} at={[x, 0.58, 0]} radius={0.375} height={0.038} shade={dark} rotation={side} alpha={alpha} />
            ))}
            <Cylinder at={[0.52, 0.59, 0]} radius={0.42} height={0.26} rotation={side} {...colored} />
            <group ref={rotorRef} position={[0.69, 0.59, 0]}>
              <Cylinder at={[0, 0, 0]} radius={0.23} height={0.12} rotation={side} shade={silver} alpha={alpha} />
              <Block size={[0.04, 0.26, 0.05]} at={[0.07, 0.06, 0]} shade={dark} alpha={alpha} />
            </group>
            <Cylinder at={[0.51, 0.98, 0]} radius={0.15} height={0.33} shade={silver} alpha={alpha} />
            <Block size={[0.35, 0.15, 0.28]} at={[-0.19, 0.96, 0]} {...cabinet} />
          </>
        );

      case 'water-tank':
        return (
          <>
            <Cylinder at={[0, 0.11, 0]} radius={1.1} height={0.16} shade={dark} alpha={alpha} />
            <Cylinder at={[0, 0.64, 0]} radius={0.94} height={1.04} {...colored} />
            <Cylinder at={[0, 1.2, 0]} radius={0.58} lower={0.94} height={0.18} {...colored} />
            {[0.32, 0.98].map((y) => (
              <Cylinder key={y} at={[0, y, 0]} radius={0.97} height={0.055} shade={dark} alpha={alpha} />
            ))}
            <Cylinder at={[0, 1.38, 0]} radius={0.23} height={0.15} shade={dark} alpha={alpha} />
          </>
        );

      case 'mdp':
      case 'sdp':
        return (
          <>
            <Block size={[1.05, 1.48, 0.62]} at={[0, 0.84, 0]} {...cabinet} />
            <Block size={[1.11, 0.13, 0.69]} at={[0, 0.17, 0]} shade={dark} alpha={alpha} />
            <Block size={[0.58, 0.25, 0.05]} at={[0, 1.2, 0.32]} shade={dark} alpha={alpha} />
            <Block size={[0.36, 0.09, 0.03]} at={[0, 1.22, 0.36]} shade={silver} alpha={alpha} />
            <Block size={[0.055, 0.19, 0.045]} at={[0.35, 0.75, 0.34]} shade={dark} alpha={alpha} />
          </>
        );

      case 'power-meter':
        return (
          <>
            <Block size={[0.82, 1.18, 0.48]} at={[0, 0.68, 0]} {...cabinet} />
            <Block size={[0.88, 0.12, 0.54]} at={[0, 0.12, 0]} shade={dark} alpha={alpha} />
            <Block size={[0.52, 0.3, 0.05]} at={[0, 0.92, 0.25]} shade={dark} alpha={alpha} />
            <Block size={[0.34, 0.12, 0.03]} at={[0, 0.92, 0.28]} shade={silver} alpha={alpha} />
          </>
        );

      case 'generator':
        return (
          <>
            <Block size={[2.62, 0.18, 1.12]} at={[0, 0.17, 0]} shade={dark} alpha={alpha} />
            <Block size={[2.47, 0.98, 1.02]} at={[0, 0.73, 0]} {...cabinet} />
            <Block size={[0.48, 0.26, 0.045]} at={[-0.67, 0.91, 0.52]} shade={dark} alpha={alpha} />
            {Array.from({ length: 5 }, (_, i) => (
              <Block key={i} size={[0.86, 0.036, 0.04]} at={[0.52, 0.48 + i * 0.12, 0.53]} shade={dark} alpha={alpha} />
            ))}
            <Cylinder at={[0.82, 1.36, -0.2]} radius={0.09} height={0.33} shade={silver} alpha={alpha} />
          </>
        );

      case 'hvac':
        return (
          <>
            <Block size={[1.8, 0.76, 0.54]} at={[0, 0.61, 0]} {...cabinet} />
            <Block size={[1.88, 0.11, 0.64]} at={[0, 0.18, 0]} shade={silver} alpha={alpha} />
            {fan([-0.43, 0.6, 0.3], 0.29, front)}
            {fan([0.43, 0.6, 0.3], 0.29, front)}
          </>
        );

      case 'chiller':
        return (
          <>
            <Block size={[3.2, 0.15, 1.5]} at={[0, 0.17, 0]} shade={dark} alpha={alpha} />
            <Cylinder at={[0, 0.62, 0.24]} radius={0.44} height={2.83} rotation={side} {...colored} />
            <Cylinder at={[0, 0.87, -0.41]} radius={0.37} height={2.72} rotation={side} {...colored} />
            {[-1.22, 1.22].map((x) => (
              <Cylinder key={x} at={[x, 0.62, 0.24]} radius={0.46} height={0.075} shade={dark} rotation={side} alpha={alpha} />
            ))}
            <Block size={[0.86, 0.42, 0.42]} at={[0.32, 1.31, -0.33]} {...cabinet} />
            <Block size={[0.54, 0.13, 0.045]} at={[0.32, 1.36, -0.1]} shade={dark} alpha={alpha} />
          </>
        );

      case 'cooling-tower':
        return (
          <>
            <Block size={[2.18, 0.21, 1.84]} at={[0, 0.17, 0]} shade={dark} alpha={alpha} />
            <Cylinder at={[0, 0.78, 0]} radius={0.83} lower={1.02} height={1.16} {...colored} segments={12} />
            <Cylinder at={[0, 1.43, 0]} radius={0.96} height={0.19} shade={silver} alpha={alpha} />
            {fan([0, 1.56, 0], 0.67)}
            {[-0.55, -0.28, 0, 0.28, 0.55].map((x) => (
              <Block key={x} size={[0.085, 0.74, 0.04]} at={[x, 0.73, 0.82]} shade={dark} alpha={alpha} />
            ))}
          </>
        );

      case 'solar-pv':
        return (
          <group position={[0, 0.52, 0]}>
            <Block size={[3.6, 0.12, 2.05]} at={[0, 0.18, 0]} shade={dark} edge={dark} alpha={alpha} />
            <mesh position={[0, 0.26, 0]} rotation={[-0.22, 0, 0]}>
              <boxGeometry args={[3.5, 0.08, 1.98]} />
              <meshStandardMaterial
                color={status === 'normal' && !isDimmed ? '#0284c7' : accent}
                metalness={0.48}
                roughness={0.28}
                emissive={status === 'critical' ? color : '#000000'}
                emissiveIntensity={status === 'critical' ? 0.3 : 0}
                transparent={alpha < 1}
                opacity={alpha}
              />
            </mesh>
            {[-1.3, 0, 1.3].map((x) => (
              <Block key={x} size={[0.14, 0.48, 0.14]} at={[x, -0.24, -0.65]} shade={dark} alpha={alpha} />
            ))}
            {[-1.3, 0, 1.3].map((x) => (
              <Block key={`f-${x}`} size={[0.14, 0.28, 0.14]} at={[x, -0.34, 0.65]} shade={dark} alpha={alpha} />
            ))}
          </group>
        );
    }
  };

  return (
    <group position={position}>
      {renderPlant()}
      <mesh
        position={[0, size[1] / 2, 0]}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta < 5) onSelect(meta.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
          if (event.pointerType !== 'touch' && !event.buttons) {
            onHover(meta.id, true);
          }
        }}
        onPointerOut={() => {
          gl.domElement.style.cursor = '';
          onHover(meta.id, false);
        }}
      >
        <boxGeometry args={size} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        {(isSelected || isHighlighted || status === 'critical') && (
          <Edges color={isSelected ? '#F26A0F' : color} threshold={12} />
        )}
      </mesh>
    </group>
  );
});
