import { memo } from 'react'
import { Piece, Planter, palette } from './primitives'

export default memo(function SiteGround() {
  return <>
    <mesh position={[0, -.44, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[185, 185]} /><shadowMaterial color="#34465c" opacity={.28} />
    </mesh>
    <Piece at={[0, -.25, .33]} size={[12.1, .29, 10.27]} color={palette.stone} />
    <Piece at={[0, -.09, 0]} size={[10.9, .10, 8.6]} color={palette.darkSlate} />
    {[-1, 0, 1, 2].map(i => <Piece key={i} at={[-1.78, -.05, 4.18 + i * .31]} size={[3.22, .095, .29]} color={palette.cream} />)}
    {[-4.25, 3.91].map(x => <group key={x}>
      <Piece at={[x, -.05, 4.58]} size={[1.16, .14, 1.17]} color={palette.slate} />
      <Piece at={[x, .035, 4.58]} size={[.94, .08, .95]} color="#828d83" />
      <Planter at={[x, .08, 4.58]} />
    </group>)}
  </>
})
