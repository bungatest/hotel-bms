import { memo } from 'react';
import { palette, roomLevels } from './constants';
import { FloorSlab } from './FloorSlab';
import { Piece, Planter } from './primitives';

const glazing = ['#647b89', '#8c9ba9', '#a79d91', '#a8b3bd'] as const;
const { ink, slate, darkSlate, timber, terracotta, cream } = palette;

function Window({
  width,
  height,
  tint,
}: {
  width: number;
  height: number;
  tint: number;
}) {
  return (
    <>
      <Piece
        at={[0, 0, 0]}
        size={[width + 0.16, height + 0.15, 0.17]}
        color={ink}
      />
      {[-1, 1].map((side, index) => (
        <Piece
          key={side}
          at={[side * width * 0.25, 0, 0.093]}
          size={[width * 0.5 - 0.047, height, 0.025]}
          color={glazing[(tint + index) % glazing.length] ?? '#647b89'}
          glassPane
        />
      ))}
      <Piece
        at={[0, -height * 0.5 - 0.07, 0.1]}
        size={[width + 0.19, 0.065, 0.22]}
        color={timber}
      />
    </>
  );
}

export const FacadeWalls = memo(function FacadeWalls() {
  return (
    <>
      <Piece at={[0.62, 1.49, -0.62]} size={[8.07, 2.98, 5.6]} color={darkSlate} />
      <Piece at={[0.7, 1.35, 2.29]} size={[7.85, 2.7, 0.12]} color={ink} />
      {[-2.6, -1.3, 0, 1.3, 2.6, 3.9].map((x, i) => (
        <group key={x} position={[x, 1.31, 2.39]}>
          <Window width={1.14} height={2.34} tint={i} />
        </group>
      ))}
      <Piece at={[2.85, 1.48, 2.77]} size={[3.9, 2.96, 0.56]} color={ink} />
      {Array.from({ length: 16 }, (_, i) => (
        <Piece
          key={i}
          at={[1.03 + i * 0.236, 1.43, 3.12]}
          size={[0.066, 2.81, 0.2]}
          color={i % 3 ? terracotta : timber}
        />
      ))}
      <Piece at={[-1.58, 2.85, 3.63]} size={[5.16, 0.16, 2.48]} color={cream} />
      <Piece at={[-1.58, 2.73, 3.63]} size={[4.94, 0.08, 2.4]} color={timber} />
      {[-4.03, 0.87].map((x) => (
        <Piece key={x} at={[x, 1.39, 4.76]} size={[0.19, 2.78, 0.21]} color={cream} />
      ))}
      {roomLevels.map((y, i) => (
        <group key={y} position={[0, y, 0]}>
          <Piece at={[0, 1.475, -0.22]} size={[9.35, 2.95, 6.8]} color={slate} />
          <Piece at={[-0.28, 1.475, 3.25]} size={[1.2, 2.95, 0.36]} color={cream} />
          <Piece at={[-4.38, 1.475, 3.22]} size={[0.57, 2.95, 0.29]} color={darkSlate} />
          <Piece
            at={[4.04, 1.475, 3.25]}
            size={[1.26, 2.95, 0.37]}
            color={i > 2 ? terracotta : slate}
          />
          <FloorSlab emphasis={i === 0 || i === 3} />
          {[-2.52, 1.73].map((x, j) => (
            <group key={x} position={[x, 0, 3.26]}>
              <group position={[0, 1.51, 0]}>
                <Window width={2.12} height={2.08} tint={i + j} />
              </group>
              <Piece at={[-0.04, 0.245, 0.5]} size={[2.73, 0.16, 1.2]} color={ink} />
              <Piece
                at={[-0.1, 0.61, 1.06]}
                size={[2.56, 0.52, 0.11]}
                color={j === 1 && i === 3 ? timber : terracotta}
              />
              {[-1.36, 1.28].map((side) => (
                <Piece
                  key={side}
                  at={[side, 0.62, 0.55]}
                  size={[0.1, 0.56, 1.04]}
                  color={ink}
                />
              ))}
              <Piece at={[-0.1, 0.89, 1.07]} size={[2.64, 0.045, 0.13]} color={timber} />
              <Piece
                at={[-0.07, 2.69, 0.46]}
                size={[2.77, 0.09, 1.12]}
                color={i > 2 ? timber : cream}
              />
              {(i + j) % 3 === 1 && <Planter at={[-0.98, 0.33, 0.61]} />}
            </group>
          ))}
          {[-1, 0.73, 1.89].map((z, j) => (
            <group
              key={z}
              position={[4.69, 1.59, z]}
              rotation={[0, Math.PI / 2, 0]}
            >
              <Window width={j === 0 ? 1.06 : 0.62} height={1.59} tint={i + j + 1} />
            </group>
          ))}
          <Piece at={[4.75, 1.47, -2.65]} size={[0.24, 2.95, 1.67]} color={darkSlate} />
          <Piece at={[4.77, 0.49, -0.92]} size={[0.2, 0.43, 1.29]} color={ink} />
          <Piece at={[4.76, 1.475, 2.7]} size={[0.21, 2.95, 0.23]} color={cream} />
          {[-2.12, 0.23, 2.51].map((x, j) => (
            <group
              key={x}
              position={[x, 1.58, -3.65]}
              rotation={[0, Math.PI, 0]}
            >
              <Window width={1.48} height={1.55} tint={i + j} />
            </group>
          ))}
          {[-1.35, 0.84].map((z, j) => (
            <group
              key={z}
              position={[-4.69, 1.55, z]}
              rotation={[0, -Math.PI / 2, 0]}
            >
              <Window width={1.1} height={1.7} tint={i + j} />
            </group>
          ))}
        </group>
      ))}
    </>
  );
});
