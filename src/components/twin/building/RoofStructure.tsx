import { memo } from 'react';
import { palette, roofLevel } from './constants';
import { Piece, Planter } from './primitives';

const { ink, timber, terracotta, darkSlate, cream } = palette;

export const RoofStructure = memo(function RoofStructure() {
  return (
    <group position={[0, roofLevel, 0]}>
      <Piece at={[0, 0.12, -0.1]} size={[9.72, 0.24, 7.24]} color={ink} />
      <Piece at={[0, 0.28, -0.12]} size={[9.2, 0.1, 6.78]} color={cream} />
      <Piece at={[0.05, 0.58, 3.5]} size={[9.55, 0.66, 0.22]} color={timber} />
      <Piece at={[-4.62, 0.67, -0.09]} size={[0.23, 0.88, 7.01]} color={darkSlate} />
      <Piece at={[4.61, 1.24, -0.96]} size={[0.28, 2.2, 5.25]} color={darkSlate} />
      <Piece at={[0.1, 1.25, -3.54]} size={[9.35, 2.22, 0.24]} color={ink} />
      <Piece at={[2.95, 1.14, -1.84]} size={[3.28, 1.87, 2.82]} color={timber} />
      <Piece at={[2.95, 2.13, -1.84]} size={[3.46, 0.14, 3.02]} color={ink} />
      {[-4.45, -0.91, 1.1].map((x) => (
        <group key={x}>
          <Piece at={[x, 1.47, 3.26]} size={[0.26, 2.6, 0.28]} color={terracotta} />
          <Piece at={[x, 2.72, 1.25]} size={[0.29, 0.23, 4.36]} color={timber} />
        </group>
      ))}
      <Piece at={[-1.7, 2.72, 3.33]} size={[5.86, 0.24, 0.25]} color={terracotta} />
      <Piece at={[-1.7, 2.72, -0.86]} size={[5.86, 0.24, 0.28]} color={ink} />
      {Array.from({ length: 12 }, (_, i) => (
        <Piece
          key={i}
          at={[-4.2 + i * 0.45, 2.67, 1.23]}
          size={[0.09, 0.12, 4.15]}
          color={i % 2 ? timber : terracotta}
        />
      ))}
      <Planter at={[-3.79, 0.33, 2.87]} />
      <Planter at={[2.87, 0.33, 2.68]} />
    </group>
  );
});
