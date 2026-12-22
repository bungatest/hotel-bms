import {
  Component,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { OrthographicCamera, Vector3 } from 'three';
import { EQUIPMENT_CATALOG } from '../../config/equipmentCatalog';
import type { EquipmentGroup, EquipmentMeta } from '../../types/bms';
import { HOTEL_FLOORS, serviceLevels, type FloorId } from './building/constants';
import {
  ArchitecturalSky,
  FloorShell,
  HotelExterior,
  HotelFrame,
  TechnicalGrid,
} from './building/HotelArchitecture';
import { EquipmentMesh } from './EquipmentMesh';
import { EquipmentPopup } from './EquipmentPopup';
import { TelemetryAnchor, type TelemetryAnchorRefs } from './TelemetryAnchor';

export type TwinGroupFilter = 'all' | EquipmentGroup;
export type TwinViewMode = 'exterior' | 'interior' | 'frame';
type FloorChoice = FloorId | 'all';
type V3 = [number, number, number];
type Focus = { target: V3; scale: number };

const OVERVIEW: Record<TwinViewMode, Focus> = {
  exterior: { target: [0, 9.6, 0.1], scale: 1 },
  interior: { target: [0, 7.6, 0.15], scale: 1 },
  frame: { target: [0, 8.1, 0], scale: 1 },
};

const EXTERIOR_DIRECTION = new Vector3(18, 6.2, 30);
const TECHNICAL_DIRECTION = new Vector3(11, 9, 29);
const INSIDE_SCALE_X = 0.69;

const VIEW_MODES: readonly { id: TwinViewMode; label: string; caption: string }[] = [
  { id: 'exterior', label: 'Eksterior', caption: 'FASAD UTUH' },
  { id: 'interior', label: 'Interior', caption: 'POTONGAN GEDUNG' },
  { id: 'frame', label: 'Kerangka', caption: 'STRUKTUR GEDUNG' },
];

const FLOOR_MAP: Readonly<Record<FloorId, (typeof HOTEL_FLOORS)[number]>> = {
  rooftop: HOTEL_FLOORS[0]!,
  rooms: HOTEL_FLOORS[1]!,
  ground: HOTEL_FLOORS[2]!,
  basement: HOTEL_FLOORS[3]!,
};

interface PlacedUnit {
  readonly meta: EquipmentMeta;
  readonly floorId: FloorId;
  readonly at: V3;
}

const EQUIPMENT_PLACEMENT: Readonly<Record<string, { floorId: FloorId; x: number; z: number }>> = {
  'mdp-01': { floorId: 'basement', x: -4.45, z: -1.1 },
  'sdp-01': { floorId: 'basement', x: -2.6, z: -1.1 },
  'pump-01': { floorId: 'basement', x: -3.2, z: 1.75 },
  'chiller-01': { floorId: 'basement', x: 2.25, z: 1.45 },
  'gen-01': { floorId: 'basement', x: 3.45, z: -1.15 },
  'pm-01': { floorId: 'ground', x: 3.4, z: -0.9 },
  'hvac-01': { floorId: 'rooms', x: -0.35, z: 1.75 },
  'pv-01': { floorId: 'rooftop', x: -3.25, z: -0.55 },
  'tank-01': { floorId: 'rooftop', x: 3.15, z: 1.25 },
  'ct-01': { floorId: 'rooftop', x: 3.05, z: -1.65 },
};

function placeEquipmentUnits(): PlacedUnit[] {
  return EQUIPMENT_CATALOG.map((meta) => {
    const slot = EQUIPMENT_PLACEMENT[meta.id];
    const floorId: FloorId = slot?.floorId ?? (
      meta.floorLabel === 'RF'
        ? 'rooftop'
        : meta.floorLabel === 'GF'
          ? 'ground'
          : meta.floorLabel.startsWith('L')
            ? 'rooms'
            : 'basement'
    );
    const floorY = FLOOR_MAP[floorId].y;
    return {
      meta,
      floorId,
      at: [slot?.x ?? meta.position3D[0], floorY + 0.05, slot?.z ?? meta.position3D[2]],
    };
  });
}

function applyCameraPose(
  camera: OrthographicCamera,
  controls: ComponentRef<typeof OrbitControls>,
  target: Vector3,
  position: Vector3,
  zoom: number,
): void {
  controls.target.copy(target);
  camera.position.copy(position);
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
  controls.update();
}

function lerpCameraPose(
  camera: OrthographicCamera,
  controls: ComponentRef<typeof OrbitControls>,
  destination: { target: Vector3; position: Vector3; zoom: number },
  factor: number,
): void {
  controls.target.lerp(destination.target, factor);
  camera.position.lerp(destination.position, factor);
  camera.zoom += (destination.zoom - camera.zoom) * factor;
  camera.updateProjectionMatrix();
  controls.update();
}

function CameraRig({ focus, mode }: { focus: Focus; mode: TwinViewMode }) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, size, invalidate } = useThree();
  const initializedRef = useRef(false);
  const transition = useRef<{ target: Vector3; position: Vector3; zoom: number } | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !(camera instanceof OrthographicCamera)) return;
    const target = new Vector3(...focus.target);
    const exterior = mode === 'exterior';
    const zoom =
      Math.max(
        1,
        Math.min(
          size.height / (exterior ? 24.8 : 26.8),
          size.width / (exterior ? 15.2 : 14.5),
        ),
      ) * focus.scale;
    const pose = {
      target,
      position: target.clone().add(exterior ? EXTERIOR_DIRECTION : TECHNICAL_DIRECTION),
      zoom,
    };
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!initializedRef.current || prefersReduced) {
      initializedRef.current = true;
      applyCameraPose(camera, controls, target, pose.position, zoom);
    } else {
      transition.current = pose;
    }
    invalidate();
  }, [camera, focus, invalidate, mode, size.height, size.width]);

  useFrame((state, delta) => {
    const destination = transition.current;
    const controls = controlsRef.current;
    if (!destination || !controls || !(state.camera instanceof OrthographicCamera)) return;
    const done =
      state.camera.position.distanceTo(destination.position) < 0.025 &&
      controls.target.distanceTo(destination.target) < 0.025 &&
      Math.abs(state.camera.zoom - destination.zoom) < 0.05;
    const factor = done ? 1 : 1 - Math.exp(-delta * 10);
    lerpCameraPose(state.camera, controls, destination, factor);
    if (done) transition.current = null;
    else invalidate();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.13}
      minZoom={7}
      maxZoom={140}
      maxPolarAngle={Math.PI * (mode === 'exterior' ? 0.495 : 0.54)}
      onStart={() => {
        transition.current = null;
      }}
    />
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full min-h-72 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-slate-600">
          <p className="font-medium text-slate-800">Visualisasi 3D memerlukan WebGL.</p>
          <p className="text-xs text-slate-500">
            Detail equipment tetap dapat dipantau dari halaman Electrical &amp; Utilities.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const CAMERA_PROPS = { position: [11, 16.6, 29] as V3, near: 0.1, far: 250, zoom: 24 };

const SceneCanvas = memo(function SceneCanvas({
  units,
  floor,
  mode,
  activeGroup,
  activeUnit,
  focus,
  onSelect,
  onHover,
  onClose,
  anchorRefs,
}: {
  units: readonly PlacedUnit[];
  floor: FloorChoice;
  mode: TwinViewMode;
  activeGroup: TwinGroupFilter;
  activeUnit?: PlacedUnit;
  focus: Focus;
  onSelect: (id: string) => void;
  onHover: (id: string, inside: boolean) => void;
  onClose: () => void;
  anchorRefs: TelemetryAnchorRefs;
}) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-amber-300 bg-amber-50/90 p-6 text-center text-[#111827]">
        <h3 className="text-[16px] font-medium text-amber-900">
          Koneksi WebGL terputus
        </h3>
        <p className="mt-1.5 max-w-sm text-[12px] text-amber-800">
          Renderer 3D kehilangan konteks WebGL. Klik Muat Ulang untuk mencoba
          memulihkan tampilan 3D.
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="mt-4 rounded-full bg-[#F26A0F] px-4 py-1.5 text-[12px] font-medium text-white transition hover:bg-[#d95d0a]"
        >
          Muat Ulang 3D
        </button>
      </div>
    );
  }

  return (
    <SceneBoundary>
      <Canvas
        orthographic
        shadows
        camera={CAMERA_PROPS}
        dpr={[1, 1.75]}
        onPointerMissed={onClose}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            setContextLost(true);
          });
          gl.domElement.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
        className="h-full w-full"
      >
        {mode === 'exterior' ? (
          <>
            <hemisphereLight args={['#dbe3fe', '#8884a1', 1.55]} />
            <directionalLight
              castShadow
              position={[-17, 24, 15]}
              intensity={2.4}
              color="#ffdfc2"
              shadow-camera-left={-24}
              shadow-camera-right={24}
              shadow-camera-bottom={-23}
              shadow-camera-top={24}
              shadow-camera-far={95}
              shadow-mapSize={[2048, 2048]}
              shadow-normalBias={0.045}
              shadow-bias={-0.00018}
            />
            <directionalLight intensity={0.58} position={[12, 6, -8]} color="#b1c4ff" />
            <HotelExterior />
          </>
        ) : (
          <>
            <TechnicalGrid />
            {mode === 'frame' ? (
              <>
                <ambientLight intensity={0.85} />
                <HotelFrame floor={floor} />
              </>
            ) : (
              <>
                <ambientLight intensity={0.95} color="#f8fafc" />
                <directionalLight intensity={1.65} position={[-8, 20, 11]} color="#ffffff" />
                <directionalLight intensity={0.58} position={[8, 4, -8]} color="#94a3b8" />
                <group scale={[INSIDE_SCALE_X, 1, 1]}>
                  {serviceLevels.map((y) => (
                    <FloorShell
                      key={y}
                      floor={FLOOR_MAP.rooms}
                      y={y}
                      secondary
                      active={floor === 'rooms'}
                      dim={floor !== 'all' && floor !== 'rooms'}
                    />
                  ))}
                  {HOTEL_FLOORS.map((row) => (
                    <FloorShell
                      key={row.id}
                      floor={row}
                      active={floor === row.id}
                      dim={floor !== 'all' && row.id !== floor}
                    />
                  ))}
                  {units
                    .filter((unit) => floor === 'all' || unit.floorId === floor)
                    .map((unit) => {
                      const matchesGroup =
                        activeGroup === 'all' || unit.meta.group === activeGroup;
                      return (
                        <EquipmentMesh
                          key={unit.meta.id}
                          meta={unit.meta}
                          position={unit.at}
                          isHighlighted={activeGroup !== 'all' && matchesGroup}
                          isDimmed={!matchesGroup}
                          isSelected={activeUnit?.meta.id === unit.meta.id}
                          onSelect={onSelect}
                          onHover={onHover}
                        />
                      );
                    })}
                </group>
              </>
            )}
          </>
        )}

        <CameraRig focus={focus} mode={mode} />
        {mode === 'interior' && activeUnit && (
          <TelemetryAnchor
            at={[activeUnit.at[0] * INSIDE_SCALE_X, activeUnit.at[1] + 0.85, activeUnit.at[2]]}
            refs={anchorRefs}
          />
        )}
      </Canvas>
    </SceneBoundary>
  );
});

const FLOOR_CHOICES: readonly { id: FloorChoice; code: string; name: string }[] = [
  { id: 'all', code: 'ALL', name: 'Semua Lantai' },
  ...HOTEL_FLOORS.map((floor) => ({ id: floor.id, code: floor.code, name: floor.name })),
];

interface TwinSceneProps {
  readonly heightClass?: string;
  readonly groupFilter?: TwinGroupFilter;
  readonly onGroupFilterChange?: (group: TwinGroupFilter) => void;
  readonly variant?: 'embedded' | 'full';
}

export function TwinScene({
  heightClass = 'h-[540px]',
  groupFilter,
  onGroupFilterChange,
  variant = 'embedded',
}: TwinSceneProps) {
  const [internalGroup, setInternalGroup] = useState<TwinGroupFilter>('all');
  const [mode, setMode] = useState<TwinViewMode>(variant === 'full' ? 'exterior' : 'interior');
  const [floor, setFloor] = useState<FloorChoice>('all');
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus>(
    variant === 'full' ? OVERVIEW.exterior : OVERVIEW.interior,
  );

  const units = useMemo(() => placeEquipmentUnits(), []);
  const activeGroup = groupFilter ?? internalGroup;
  const setActiveGroup = onGroupFilterChange ?? setInternalGroup;

  const activeUnit = units.find(
    (unit) =>
      unit.meta.id === (pinnedId ?? previewId) &&
      (floor === 'all' || unit.floorId === floor),
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const hoverTimerRef = useRef<number | undefined>(undefined);
  const anchorRefs = useMemo(
    () => ({ stage: stageRef, dock: dockRef, line: lineRef }),
    [],
  );

  const cancelHover = useCallback(() => {
    window.clearTimeout(hoverTimerRef.current);
  }, []);

  const closePopup = useCallback(() => {
    cancelHover();
    setPinnedId(null);
    setPreviewId(null);
  }, [cancelHover]);

  const handleSelect = useCallback(
    (id: string) => {
      cancelHover();
      setPreviewId(null);
      setPinnedId(id);
    },
    [cancelHover],
  );

  const handleHover = useCallback(
    (id: string, inside: boolean) => {
      cancelHover();
      if (inside) {
        setPreviewId(id);
      } else {
        hoverTimerRef.current = window.setTimeout(() => setPreviewId(null), 450);
      }
    },
    [cancelHover],
  );

  useEffect(() => cancelHover, [cancelHover]);

  useEffect(() => {
    if (!activeUnit) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePopup();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [activeUnit, closePopup]);

  const floorFocus = (next: FloorChoice, view: TwinViewMode): Focus => {
    const row = HOTEL_FLOORS.find((item) => item.id === next);
    if (row && view !== 'exterior') {
      return {
        target: [0, row.y + (view === 'frame' ? 1.15 : 0.65), 0.2],
        scale: 1.65,
      };
    }
    return { ...OVERVIEW[view] };
  };

  const chooseFloor = (next: FloorChoice) => {
    closePopup();
    setFloor(next);
    setFocus(floorFocus(next, mode));
  };

  const chooseMode = (next: TwinViewMode) => {
    if (next === mode) return;
    const nextFloor = next === 'exterior' ? 'all' : floor;
    closePopup();
    setMode(next);
    setFloor(nextFloor);
    setFocus(floorFocus(nextFloor, next));
  };

  const locateEquipment = (id: string) => {
    const unit = units.find((entry) => entry.meta.id === id);
    if (!unit) return;
    setMode('interior');
    handleSelect(id);
    setFloor(unit.floorId);
    setFocus({
      target: [unit.at[0] * INSIDE_SCALE_X, unit.at[1] + 0.72, unit.at[2]],
      scale: 1.95,
    });
  };

  const isExterior = mode === 'exterior';

  return (
    <div
      className={`glass-card flex flex-col overflow-hidden ${heightClass}`}
      aria-label="Visualisasi 3D gedung hotel"
    >
      {/* Top toolbar matching HotelBMS pakem design */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 bg-white/60 px-3 py-2.5 sm:px-4">
        <div
          role="group"
          aria-label="Mode tampilan gedung"
          className="inline-flex rounded-full bg-slate-900/[0.045] p-0.5"
        >
          {VIEW_MODES.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => chooseMode(item.id)}
                className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${
                  active
                    ? 'bg-[#F26A0F] text-white shadow-sm'
                    : 'text-[#334155] hover:bg-white/80 hover:text-[#111827]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'interior' && (
            <div
              className="inline-flex rounded-full border border-slate-200 bg-white/85 p-0.5"
              role="group"
              aria-label="Highlight equipment group"
            >
              {(['all', 'electrical', 'utilities'] as const).map((group) => {
                const active = activeGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setActiveGroup(group)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                      active
                        ? 'bg-[#111827] text-white'
                        : 'text-[#475569] hover:bg-slate-100'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => chooseFloor('all')}
            className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-medium text-[#334155] transition hover:bg-white"
          >
            Reset View
          </button>
        </div>
      </div>

      {/* Main 3D Stage */}
      <div
        ref={stageRef}
        className={`relative min-h-0 flex-1 overflow-hidden ${
          isExterior
            ? 'bg-[#adb8d6]'
            : 'bg-[radial-gradient(ellipse_at_48%_40%,#f8fbfa_0%,#eef3f2_56%,#e4eceb_100%)]'
        }`}
      >
        {isExterior && <ArchitecturalSky />}

        {/* Mode caption pill */}
        <div
          className={`pointer-events-none absolute left-3 top-3 z-10 hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] sm:inline-flex ${
            isExterior
              ? 'border-white/60 bg-white/80 text-[#334155] backdrop-blur-md'
              : 'border-slate-200/90 bg-white/80 text-[#475569] backdrop-blur-md'
          }`}
        >
          MODEL 3D / {VIEW_MODES.find((item) => item.id === mode)?.caption}
        </div>

        {/* Floating floor selector rail (interior & frame modes) */}
        {!isExterior && (
          <nav
            aria-label="Pilih lantai"
            className={`absolute left-3 z-20 flex flex-col gap-1 rounded-2xl border border-white/90 bg-white/85 p-1.5 shadow-sm backdrop-blur-md ${
              variant === 'full' ? 'top-11 w-40' : 'top-3 sm:top-11'
            }`}
          >
            {FLOOR_CHOICES.map((choice) => {
              const active = floor === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => chooseFloor(choice.id)}
                  className={`flex items-center gap-2 rounded-xl px-2 py-1 text-left text-[11px] font-medium transition ${
                    active
                      ? 'bg-[#F26A0F]/12 text-[#c2410c]'
                      : 'text-[#334155] hover:bg-slate-100/80'
                  }`}
                >
                  <span
                    className={`grid min-w-[30px] place-items-center rounded-md px-1 py-0.5 font-mono text-[10px] font-semibold ${
                      active
                        ? 'bg-[#F26A0F] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {choice.code}
                  </span>
                  {variant === 'full' && (
                    <span className="truncate">{choice.name}</span>
                  )}
                </button>
              );
            })}

            {variant === 'full' && mode === 'interior' && (
              <div className="mt-1 border-t border-slate-200/80 pt-1.5">
                <label className="block px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Equipment
                  <select
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-[#111827] outline-none focus:border-[#F26A0F]"
                    value={pinnedId ?? ''}
                    onChange={(event) =>
                      event.target.value
                        ? locateEquipment(event.target.value)
                        : closePopup()
                    }
                  >
                    <option value="">Pilih…</option>
                    {EQUIPMENT_CATALOG.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </nav>
        )}

        {/* Three.js Canvas */}
        <SceneCanvas
          units={units}
          floor={floor}
          mode={mode}
          activeGroup={activeGroup}
          activeUnit={activeUnit}
          focus={focus}
          onSelect={handleSelect}
          onHover={handleHover}
          onClose={closePopup}
          anchorRefs={anchorRefs}
        />

        {/* SVG Leader Line + Docked Telemetry Popup */}
        {mode === 'interior' && activeUnit && (
          <>
            <svg
              className="pointer-events-none absolute inset-0 z-[15] hidden h-full w-full overflow-hidden md:block"
              aria-hidden="true"
            >
              <path
                ref={lineRef}
                fill="none"
                stroke="#F26A0F"
                strokeOpacity="0.72"
                strokeWidth="1.35"
                strokeDasharray="4 3"
              />
            </svg>
            <div
              ref={dockRef}
              onPointerEnter={cancelHover}
              onPointerLeave={() => {
                if (!pinnedId) handleHover(activeUnit.meta.id, false);
              }}
              className="absolute bottom-3 left-3 right-3 z-30 max-h-[calc(100%-24px)] overflow-y-auto md:bottom-auto md:left-auto md:right-3 md:top-[var(--telemetry-top,14px)] md:w-[292px]"
            >
              <EquipmentPopup
                equipmentId={activeUnit.meta.id}
                onClose={closePopup}
              />
            </div>
          </>
        )}

        {/* XYZ Axis Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 z-10 hidden items-end gap-1 rounded-lg border border-white/80 bg-white/80 px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 backdrop-blur-md sm:flex"
        >
          <svg viewBox="0 0 30 28" width="24" height="22" fill="none">
            <path d="M14 18V3m0 15 12 5m-12-5L3 25" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="14" cy="18" r="2.3" fill="#F26A0F" />
          </svg>
          XYZ
        </div>
      </div>

      {/* Subtle footer hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 bg-white/60 px-3.5 py-2 text-[11px] text-[#475569]">
        <span>
          {mode === 'exterior'
            ? 'Fasad tertutup. Pilih Interior untuk melihat equipment.'
            : mode === 'frame'
              ? 'Struktur terbuka: kolom, balok, dan pelat lantai.'
              : 'Klik atau arahkan kursor ke equipment untuk telemetri.'}
        </span>
        <span className="hidden font-mono text-[10px] text-slate-500 sm:inline">
          Drag: putar &middot; Scroll: zoom &middot; Klik kanan: geser
        </span>
      </div>
    </div>
  );
}
