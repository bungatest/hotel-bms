import { memo } from 'react';
import { roofLevel, roomLevels, type FloorId } from './constants';
import { StructureMember } from './FloorSlab';

const levels: readonly { y: number; id: FloorId }[] = [
  { y: -3.4, id: 'basement' },
  { y: 0, id: 'ground' },
  ...roomLevels.map((y) => ({ y, id: 'rooms' as const })),
  { y: roofLevel, id: 'rooftop' },
];

export const CoreStructure = memo(function CoreStructure({
  floor,
}: {
  floor: FloorId | 'all';
}) {
  return (
    <group>
      {levels.map(({ y, id }, i) => {
        const height = (levels[i + 1]?.y ?? 20.4) - y;
        const style = { active: floor === id, dim: floor !== 'all' && floor !== id };
        return (
          <group key={y} position={[0, y, 0]}>
            <StructureMember at={[0, 0, -0.17]} size={[9.65, 0.19, 7.39]} {...style} />
            {[-4.53, -0.7, 4.53].flatMap((x) =>
              [-3.65, 0.05, 3.3].map((z) => (
                <StructureMember
                  key={`${x}-${z}`}
                  at={[x, height * 0.5, z]}
                  size={[0.17, height, 0.17]}
                  {...style}
                />
              )),
            )}
            {[-3.65, 0.05, 3.3].map((z) => (
              <StructureMember
                key={z}
                at={[0, height - 0.12, z]}
                size={[9.2, 0.17, 0.17]}
                {...style}
              />
            ))}
            {[-4.53, -0.7, 4.53].map((x) => (
              <StructureMember
                key={x}
                at={[x, height - 0.12, -0.17]}
                size={[0.17, 0.17, 7.04]}
                {...style}
              />
            ))}
          </group>
        );
      })}
    </group>
  );
});
