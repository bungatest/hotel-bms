import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import { EQUIPMENT_CATALOG } from '../../config/equipmentCatalog';
import { EquipmentMesh } from './EquipmentMesh';

export function TwinScene() {
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <Canvas
        shadows
        camera={{ position: [4.2, 3.2, 4.6], fov: 45 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#020617']} />
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[6, 8, 5]}
          intensity={1.25}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-4, 3, -3]} intensity={0.45} color="#38bdf8" />

        <Grid
          position={[0, 0, 0]}
          args={[16, 16]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#1e293b"
          sectionSize={4}
          sectionThickness={1}
          sectionColor="#334155"
          fadeDistance={22}
          infiniteGrid
        />

        {EQUIPMENT_CATALOG.map((item) => (
          <EquipmentMesh
            key={item.id}
            equipmentId={item.id}
            name={item.name}
            position={item.position3D}
          />
        ))}

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={2.5}
          maxDistance={14}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      </Canvas>
    </div>
  );
}
