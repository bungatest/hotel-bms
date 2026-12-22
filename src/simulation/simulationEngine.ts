import {
  BASE_TICK_INTERVAL_MS,
  EQUIPMENT_CATALOG,
} from '../config/equipmentCatalog';
import { generatePumpSample } from './pumpSimulator';
import { useBmsStore } from '../store/useBmsStore';

let activeTimerId: number | null = null;
let unsubscribeStore: (() => void) | null = null;
let activeSpeedMultiplier: number | null = null;
let activeIsRunning: boolean | null = null;

function clearActiveTimer(): void {
  if (activeTimerId !== null) {
    window.clearInterval(activeTimerId);
    activeTimerId = null;
  }
}

function runSimulationTick(): void {
  const store = useBmsStore.getState();
  const now = Date.now();

  for (const meta of EQUIPMENT_CATALOG) {
    const equipmentState = store.equipment[meta.id];
    if (!equipmentState) {
      continue;
    }

    if (meta.type === 'pump') {
      const sample = generatePumpSample(equipmentState.faultMode, now);
      store.applyTelemetryTick(meta.id, sample);
    }
  }
}

function syncTimerWithStore(): void {
  const { isRunning, speedMultiplier } = useBmsStore.getState();

  if (
    activeIsRunning === isRunning &&
    activeSpeedMultiplier === speedMultiplier
  ) {
    return;
  }

  activeIsRunning = isRunning;
  activeSpeedMultiplier = speedMultiplier;

  clearActiveTimer();

  if (!isRunning) {
    return;
  }

  const intervalMs = Math.max(500, Math.round(BASE_TICK_INTERVAL_MS / speedMultiplier));
  activeTimerId = window.setInterval(runSimulationTick, intervalMs);
}

export function startSimulationEngine(): () => void {
  stopSimulationEngine();
  syncTimerWithStore();
  unsubscribeStore = useBmsStore.subscribe(syncTimerWithStore);

  return stopSimulationEngine;
}

export function stopSimulationEngine(): void {
  if (unsubscribeStore !== null) {
    unsubscribeStore();
    unsubscribeStore = null;
  }
  clearActiveTimer();
  activeIsRunning = null;
  activeSpeedMultiplier = null;
}
