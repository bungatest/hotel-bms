import { memo } from 'react';
import { Edges, Html } from '@react-three/drei';
import type { HotelFloorDefinition, Vec } from './constants';

function Block({
  size,
  at,
  shade,
  alpha = 1,
  edge,
  glow = 0,
}: {
  size: Vec;
  at: Vec;
  shade: string;
  alpha?: number;
  edge?: string;
  glow?: number;
}) {
  return (
    <mesh position={at} receiveShadow={alpha >= 1}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={shade}
        emissive={shade}
        emissiveIntensity={glow}
        roughness={0.72}
        transparent={alpha < 1}
        opacity={alpha}
        depthWrite={alpha >= 1}
      />
      {edge && (
        <Edges
          color={edge}
          threshold={16}
          transparent
          opacity={alpha < 1 ? Math.min(0.62, alpha * 2.1) : 0.8}
        />
      )}
    </mesh>
  );
}

export const FloorShell = memo(function FloorShell({
  floor,
  dim,
  active,
  y = floor.y,
  secondary = false,
}: {
  floor: HotelFloorDefinition;
  dim: boolean;
  active: boolean;
  y?: number;
  secondary?: boolean;
}) {
  const line = active ? '#F26A0F' : '#637b88';
  const room = (shade = '#a0b1be') => ({ shade, alpha: 0.17, edge: line });
  const solid = (shade = '#a3afb3') => ({ shade, alpha: 0.93, edge: line });

  if (dim || (secondary && !active)) {
    return (
      <group position={[0, y, 0]}>
        <Block
          size={[13.65, 0.19, 7.65]}
          at={[0, -0.1, 0]}
          shade="#879baa"
          alpha={0.075}
          edge="#627e96"
        />
        {[-6.65, 6.65].map((x) => (
          <Block
            key={x}
            size={[0.12, 1.63, 0.12]}
            at={[x, 0.82, -3.57]}
            shade="#8197a9"
            alpha={0.1}
          />
        ))}
      </group>
    );
  }

  return (
    <group position={[0, y, 0]}>
      <Block size={[13.65, 0.28, 7.65]} at={[0, -0.13, 0]} {...solid()} />
      <Block size={[13.22, 0.12, 7.25]} at={[0, 0.055, 0]} {...room('#dfd4c5')} />
      <Block
        size={[13.7, 0.075, 0.075]}
        at={[0, -0.22, 3.84]}
        shade={active ? '#F26A0F' : line}
        glow={active ? 0.35 : 0}
      />

      {floor.id === 'basement' && (
        <>
          <Block size={[14.1, 0.15, 8.02]} at={[0, -0.41, 0]} {...room()} />
          <Block size={[14.6, 0.1, 8.45]} at={[0, -0.58, 0]} {...room()} />
        </>
      )}

      <Block size={[13.35, 1.8, 0.095]} at={[0, 1, -3.59]} {...room()} />

      {[-6.65, 6.65].map((x) => (
        <group key={x}>
          <Block size={[0.1, 1.8, 6.1]} at={[x, 1, -0.55]} {...room()} />
          <Block size={[0.14, 0.15, 6.3]} at={[x, 1.9, -0.45]} {...solid()} />
          {[-3.57, 2.58].map((z) => (
            <Block key={z} size={[0.14, 1.91, 0.14]} at={[x, 0.96, z]} {...solid()} />
          ))}
        </group>
      ))}

      {[-4.4, -2.2, 0, 2.2, 4.4].map((x) => (
        <Block key={x} size={[0.055, 1.76, 0.075]} at={[x, 0.99, -3.5]} {...solid()} />
      ))}

      {[-1.5, 0, 1.5].map((z) => (
        <Block
          key={z}
          size={[13.05, 0.009, 0.013]}
          at={[0, 0.125, z]}
          shade={line}
          alpha={0.34}
        />
      ))}

      {[-4.4, -2.2, 0, 2.2, 4.4].map((x) => (
        <Block
          key={x}
          size={[0.013, 0.009, 7.12]}
          at={[x, 0.126, 0]}
          shade={line}
          alpha={0.34}
        />
      ))}

      {floor.id !== 'ground' && (
        <Block size={[0.08, 1.48, 4.7]} at={[0, 0.83, -1.15]} {...room()} />
      )}

      {floor.id === 'rooms' &&
        [-4.3, 2.3].map((x) => (
          <group key={x} position={[x, 0, -1.75]}>
            <Block size={[2.25, 0.27, 2.35]} at={[0, 0.22, 0]} {...solid('#6e9fa5')} />
            <Block size={[2.14, 0.19, 2.27]} at={[0, 0.43, 0]} {...solid('#e4f4f3')} />
            <Block size={[2.22, 0.63, 0.16]} at={[0, 0.52, -1.13]} {...solid()} />
            {[-0.53, 0.53].map((p) => (
              <Block
                key={p}
                size={[0.82, 0.14, 0.5]}
                at={[p, 0.58, -0.73]}
                {...solid('#f3fbf9')}
              />
            ))}
            <Block size={[0.67, 0.5, 0.66]} at={[1.72, 0.35, -0.73]} {...solid()} />
          </group>
        ))}

      {floor.id === 'basement' && (
        <>
          <Block size={[8.9, 0.16, 0.16]} at={[-0.2, 1.06, -2.3]} {...solid('#62a8b0')} />
          {[-4.4, -2.2, 3.6].map((x) => (
            <group key={x}>
              <Block size={[0.16, 0.16, 2.8]} at={[x, 1.06, -0.96]} {...solid('#62a8b0')} />
              <Block size={[0.16, 0.73, 0.16]} at={[x, 0.78, 0.4]} {...solid('#62a8b0')} />
            </group>
          ))}
        </>
      )}

      {floor.id === 'rooftop' && (
        <>
          <Block size={[5.5, 0.15, 3.12]} at={[-3.45, 1.95, -1.78]} {...room()} />
          <Block size={[0.13, 1.75, 0.13]} at={[-6.12, 1, -0.26]} {...solid()} />
          <Block size={[0.13, 1.75, 0.13]} at={[-0.78, 1, -0.26]} {...solid()} />
        </>
      )}

      {!secondary && (
        <Html
          position={[-7.85, 0.02, 3.45]}
          center
          zIndexRange={[4, 2]}
          occlude={false}
          style={{ pointerEvents: 'none' }}
        >
          <span
            className={`rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-semibold shadow-sm ${
              active
                ? 'border-[#F26A0F] bg-[#F26A0F] text-white'
                : 'border-slate-300/90 bg-white/90 text-slate-700'
            }`}
          >
            {floor.code}
          </span>
        </Html>
      )}
    </group>
  );
});
