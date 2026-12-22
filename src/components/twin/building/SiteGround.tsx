import { memo } from 'react';
import { palette } from './constants';
import { Piece, Planter } from './primitives';

export const SiteGround = memo(function SiteGround() {
  return (
    <>
      <mesh position={[0, -0.44, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[185, 185]} />
        <shadowMaterial color="#34465c" opacity={0.28} />
      </mesh>
      <Piece at={[0, -0.25, 0.33]} size={[12.1, 0.29, 10.27]} color={palette.stone} />
      <Piece at={[0, -0.09, 0]} size={[10.9, 0.1, 8.6]} color={palette.darkSlate} />
      {[-1, 0, 1, 2].map((i) => (
        <Piece
          key={i}
          at={[-1.78, -0.05, 4.18 + i * 0.31]}
          size={[3.22, 0.095, 0.29]}
          color={palette.cream}
        />
      ))}
      {[-4.25, 3.91].map((x) => (
        <group key={x}>
          <Piece at={[x, -0.05, 4.58]} size={[1.16, 0.14, 1.17]} color={palette.slate} />
          <Piece at={[x, 0.035, 4.58]} size={[0.94, 0.08, 0.95]} color="#828d83" />
          <Planter at={[x, 0.08, 4.58]} />
        </group>
      ))}
    </>
  );
});
