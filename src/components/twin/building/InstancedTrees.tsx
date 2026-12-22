import { memo, useLayoutEffect, useRef } from 'react';
import { Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three';

interface TreePlacement {
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly color: string;
}

const TREE_PLACEMENTS: readonly TreePlacement[] = [
  // Left side cluster (echoing reference image greenery + warm autumn accent)
  { x: -9.5, z: 3.5, scale: 1.45, color: '#4d7c43' },
  { x: -11.2, z: -0.5, scale: 1.8, color: '#3b6a38' },
  { x: -8.6, z: -4.2, scale: 1.6, color: '#5f8f4e' },
  { x: -10.8, z: -6.8, scale: 1.9, color: '#c48a34' },
  { x: -7.8, z: 6.4, scale: 1.0, color: '#7fa154' },
  { x: -9.6, z: 7.2, scale: 1.25, color: '#a8b048' },
  { x: -6.4, z: 8.1, scale: 0.78, color: '#6b9448' },
  { x: -13.2, z: 2.2, scale: 1.55, color: '#466f3a' },

  // Right side cluster
  { x: 9.2, z: 2.8, scale: 1.5, color: '#4c7c42' },
  { x: 11.4, z: -1.6, scale: 1.85, color: '#3a6635' },
  { x: 8.9, z: -5.4, scale: 1.55, color: '#cf8b2e' },
  { x: 12.2, z: -6.0, scale: 1.4, color: '#537f44' },
  { x: 7.8, z: 6.2, scale: 1.05, color: '#689347' },
  { x: 10.6, z: 6.0, scale: 1.35, color: '#b5943c' },
  { x: 6.2, z: 7.8, scale: 0.85, color: '#7c9f52' },

  // Rear backdrop trees
  { x: -4.8, z: -9.4, scale: 1.75, color: '#436e3b' },
  { x: -0.8, z: -10.6, scale: 1.95, color: '#3a6234' },
  { x: 3.4, z: -9.6, scale: 1.7, color: '#5b8a4c' },
  { x: 6.8, z: -9.8, scale: 1.4, color: '#c98834' },
  { x: -7.2, z: -8.6, scale: 1.3, color: '#6c9549' },
];

export const InstancedTrees = memo(function InstancedTrees() {
  const trunkRef = useRef<InstancedMesh | null>(null);
  const crownLowerRef = useRef<InstancedMesh | null>(null);
  const crownUpperRef = useRef<InstancedMesh | null>(null);

  useLayoutEffect(() => {
    const trunkMesh = trunkRef.current;
    const lowerMesh = crownLowerRef.current;
    const upperMesh = crownUpperRef.current;
    if (!trunkMesh || !lowerMesh || !upperMesh) {
      return;
    }

    const matrix = new Matrix4();
    const position = new Vector3();
    const quaternion = new Quaternion();
    const scale = new Vector3();
    const color = new Color();

    TREE_PLACEMENTS.forEach((tree, index) => {
      // Trunk
      position.set(tree.x, -0.44 + tree.scale * 0.9, tree.z);
      scale.set(tree.scale * 0.22, tree.scale * 1.8, tree.scale * 0.22);
      matrix.compose(position, quaternion, scale);
      trunkMesh.setMatrixAt(index, matrix);

      // Lower crown
      position.set(tree.x, -0.44 + tree.scale * 2.25, tree.z);
      scale.set(tree.scale * 1.15, tree.scale * 1.05, tree.scale * 1.15);
      matrix.compose(position, quaternion, scale);
      lowerMesh.setMatrixAt(index, matrix);
      color.set(tree.color);
      lowerMesh.setColorAt(index, color);

      // Upper crown
      position.set(
        tree.x + (index % 2 === 0 ? 0.16 : -0.14) * tree.scale,
        -0.44 + tree.scale * 3.15,
        tree.z + (index % 3 === 0 ? 0.12 : -0.1) * tree.scale,
      );
      scale.set(tree.scale * 0.85, tree.scale * 0.9, tree.scale * 0.85);
      matrix.compose(position, quaternion, scale);
      upperMesh.setMatrixAt(index, matrix);
      color.set(tree.color).offsetHSL(0, 0.03, 0.06);
      upperMesh.setColorAt(index, color);
    });

    trunkMesh.instanceMatrix.needsUpdate = true;
    lowerMesh.instanceMatrix.needsUpdate = true;
    upperMesh.instanceMatrix.needsUpdate = true;
    if (lowerMesh.instanceColor) {
      lowerMesh.instanceColor.needsUpdate = true;
    }
    if (upperMesh.instanceColor) {
      upperMesh.instanceColor.needsUpdate = true;
    }
  }, []);

  const count = TREE_PLACEMENTS.length;

  return (
    <group>
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, count]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.35, 0.55, 1, 7]} />
        <meshStandardMaterial color="#6e533c" roughness={0.95} />
      </instancedMesh>

      <instancedMesh
        ref={crownLowerRef}
        args={[undefined, undefined, count]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.9} metalness={0} />
      </instancedMesh>

      <instancedMesh
        ref={crownUpperRef}
        args={[undefined, undefined, count]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.88} metalness={0} />
      </instancedMesh>
    </group>
  );
});
