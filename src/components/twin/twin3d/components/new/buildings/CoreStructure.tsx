import { memo } from 'react'
import type { Floor } from '../../../../../hotel-data'
import { StructureMember } from './FloorSlab'
import { roomLevels, roofLevel } from './primitives'

const levels = [{ y: -3.4, id: 'basement' }, { y: 0, id: 'ground' },
  ...roomLevels.map(y => ({ y, id: 'rooms' })), { y: roofLevel, id: 'rooftop' }]

export default memo(function CoreStructure({ floor }: { floor: Floor | 'all' }) {
  return <group>
    {levels.map(({ y, id }, i) => {
      const height = (levels[i + 1]?.y ?? 20.4) - y
      const style = { active: floor === id, dim: floor !== 'all' && floor !== id }
      return <group key={y} position={[0, y, 0]}>
        <StructureMember at={[0, 0, -.17]} size={[9.65, .19, 7.39]} {...style} />
        {[-4.53, -.7, 4.53].flatMap(x => [-3.65, .05, 3.3].map(z =>
          <StructureMember key={`${x}-${z}`} at={[x, height * .5, z]} size={[.17, height, .17]} {...style} />))}
        {[-3.65, .05, 3.3].map(z => <StructureMember key={z} at={[0, height - .12, z]} size={[9.2, .17, .17]} {...style} />)}
        {[-4.53, -.7, 4.53].map(x => <StructureMember key={x} at={[x, height - .12, -.17]} size={[.17, .17, 7.04]} {...style} />)}
      </group>
    })}
  </group>
})
