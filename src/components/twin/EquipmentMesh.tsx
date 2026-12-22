import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import { EQUIPMENT_STATUS_STYLES } from '../../config/statusStyles';
import { useBmsStore } from '../../store/useBmsStore';

interface EquipmentMeshProps {
  readonly equipmentId: string;
  readonly name: string;
  readonly position: readonly [number, number, number];
}

export function EquipmentMesh({
  equipmentId,
  name,
  position,
}: EquipmentMeshProps) {
  // Mandatory performance rule: subscribe ONLY to this equipment's status.
  // Numeric telemetry ticks that do not change status will NOT re-render this mesh.
  const status = useBmsStore(
    (state) => state.equipment[equipmentId]?.status ?? 'offline',
  );
  const rotorRef = useRef<Group | null>(null);
  const visual = EQUIPMENT_STATUS_STYLES[status];

  useFrame((_state, delta) => {
    const rotor = rotorRef.current;
    if (!rotor) {
      return;
    }

    const currentState = useBmsStore.getState();
    const currentStatus =
      currentState.equipment[equipmentId]?.status ?? 'offline';

    if (currentState.isRunning && currentStatus === 'normal') {
      rotor.rotation.x += delta * 4.5 * currentState.speedMultiplier;
    } else if (currentState.isRunning && currentStatus === 'warning') {
      rotor.rotation.x += delta * 1.8 * currentState.speedMultiplier;
    }
  });

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Base plinth */}
      <mesh position={[0, -0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.34, 1.4]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.65} />
      </mesh>

      {/* Main pump casing */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 1.35, 24]} />
        <meshStandardMaterial
          color={visual.hex}
          metalness={0.35}
          roughness={0.4}
          emissive={status === 'critical' ? '#7f1d1d' : '#000000'}
          emissiveIntensity={status === 'critical' ? 0.55 : 0}
        />
      </mesh>

      {/* Motor end cap & rotating indicator */}
      <group ref={rotorRef} position={[0.76, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.16, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.09, 0.14, 0]}>
          <boxGeometry args={[0.04, 0.18, 0.08]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Suction & discharge pipes */}
      <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.65, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.65, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* Minimal status label */}
      <Html position={[0, 1.38, 0]} center distanceFactor={8}>
        <div className="pointer-events-none whitespace-nowrap rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-center text-xs shadow-lg backdrop-blur-sm">
          <div className="font-semibold text-slate-100">{name}</div>
          <div style={{ color: visual.hex }} className="font-medium uppercase">
            {visual.label}
          </div>
        </div>
      </Html>
    </group>
  );
}
