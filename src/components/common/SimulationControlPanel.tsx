import { useMemo, useState } from 'react';
import {
  EQUIPMENT_CATALOG,
  SIMULATION_SPEED_OPTIONS,
} from '../../config/equipmentCatalog';
import { FAULT_SCENARIOS } from '../../config/simulationThresholds';
import { useBmsStore } from '../../store/useBmsStore';
import type { FaultScenario } from '../../types/bms';

function formatSimClock(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function SimulationControlPanel() {
  const isRunning = useBmsStore((state) => state.isRunning);
  const speedMultiplier = useBmsStore((state) => state.speedMultiplier);
  const simulatedTimeMs = useBmsStore((state) => state.simulatedTimeMs);
  const equipmentMap = useBmsStore((state) => state.equipment);
  const toggleRunning = useBmsStore((state) => state.toggleRunning);
  const setSpeedMultiplier = useBmsStore((state) => state.setSpeedMultiplier);
  const resetSimulation = useBmsStore((state) => state.resetSimulation);
  const injectScenario = useBmsStore((state) => state.injectScenario);
  const clearScenario = useBmsStore((state) => state.clearScenario);

  const [selectedScenario, setSelectedScenario] = useState<
    Exclude<FaultScenario, 'none'>
  >('water-pump-failure');
  const [selectedEquipmentId, setSelectedEquipmentId] =
    useState<string>('pump-01');

  const scenarioDef = useMemo(
    () =>
      FAULT_SCENARIOS.find((item) => item.id === selectedScenario) ??
      FAULT_SCENARIOS[0],
    [selectedScenario],
  );

  const eligibleEquipment = useMemo(() => {
    if (!scenarioDef) {
      return EQUIPMENT_CATALOG;
    }
    return EQUIPMENT_CATALOG.filter((item) =>
      scenarioDef.allowedTypes.includes(item.type),
    );
  }, [scenarioDef]);

  const effectiveEquipmentId = eligibleEquipment.some(
    (item) => item.id === selectedEquipmentId,
  )
    ? selectedEquipmentId
    : (scenarioDef?.defaultEquipmentId ?? eligibleEquipment[0]?.id ?? 'pump-01');

  const activeScenarioForEquipment =
    equipmentMap[effectiveEquipmentId]?.activeScenario ?? 'none';

  const handleScenarioChange = (nextScenario: Exclude<FaultScenario, 'none'>) => {
    setSelectedScenario(nextScenario);
    const def = FAULT_SCENARIOS.find((item) => item.id === nextScenario);
    if (def) {
      setSelectedEquipmentId(def.defaultEquipmentId);
    }
  };

  return (
    <section className="glass-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-medium text-[#111827]">
            Simulation Control Panel
          </h3>
          <p className="text-[12px] font-normal text-[#475569]">
            Interval tetap 3 detik &middot; Waktu simulasi:{' '}
            <span className="font-mono text-[#111827]">
              {formatSimClock(simulatedTimeMs)}
            </span>{' '}
            ({isRunning ? `Running ${speedMultiplier}x` : 'Paused'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleRunning}
            className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
              isRunning
                ? 'border-slate-300 bg-white text-[#111827] hover:bg-slate-50'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            {isRunning ? 'Pause' : 'Start'}
          </button>

          <div
            className="inline-flex overflow-hidden rounded-full border border-slate-200 bg-white p-0.5"
            role="group"
            aria-label="Kecepatan simulasi"
          >
            {SIMULATION_SPEED_OPTIONS.map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setSpeedMultiplier(speed)}
                className={`rounded-full px-3 py-1 text-[12px] font-normal transition ${
                  speedMultiplier === speed
                    ? 'bg-[#111827] text-white'
                    : 'text-[#475569] hover:bg-slate-100'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetSimulation}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#334155] transition hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-4 md:grid-cols-12 md:items-end">
        <label className="md:col-span-5">
          <span className="mb-1 block text-[12px] font-medium text-[#334155]">
            Skenario Fault
          </span>
          <select
            value={selectedScenario}
            onChange={(event) => {
              const matched = FAULT_SCENARIOS.find(
                (item) => item.id === event.target.value,
              );
              if (matched) {
                handleScenarioChange(matched.id);
              }
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-[12px] text-[#111827] outline-none transition focus:border-[#F26A0F]"
          >
            {FAULT_SCENARIOS.map((scenario) => (
              <option key={scenario.id} value={scenario.id}>
                {scenario.label}
              </option>
            ))}
          </select>
        </label>

        <label className="md:col-span-4">
          <span className="mb-1 block text-[12px] font-medium text-[#334155]">
            Equipment
          </span>
          <select
            value={effectiveEquipmentId}
            onChange={(event) => setSelectedEquipmentId(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-[12px] text-[#111827] outline-none transition focus:border-[#F26A0F]"
          >
            {eligibleEquipment.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.floorLabel})
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2 md:col-span-3">
          <button
            type="button"
            onClick={() => injectScenario(effectiveEquipmentId, selectedScenario)}
            className="flex-1 rounded-full bg-red-600 px-3.5 py-2 text-[12px] font-medium text-white transition hover:bg-red-500"
          >
            Inject
          </button>
          <button
            type="button"
            onClick={() => clearScenario(effectiveEquipmentId)}
            disabled={activeScenarioForEquipment === 'none'}
            className="flex-1 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-[12px] font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Clear
          </button>
        </div>
      </div>

      {scenarioDef && (
        <p className="mt-2 text-[12px] font-normal text-[#475569]">
          {scenarioDef.description} Fault langsung memengaruhi telemetry, status,
          alarm, dan objek 3D — termasuk saat Pause.
        </p>
      )}
    </section>
  );
}
