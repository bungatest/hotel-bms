import {
  BASE_TICK_INTERVAL_MS,
  EQUIPMENT_CATALOG,
} from '../config/equipmentCatalog';
import { buildEquipmentSample } from './pumpSimulator';
import { useBmsStore } from '../store/useBmsStore';

let activeTimerId: number | null = null;
let unsubscribeStore: (() => void) | null = null;

function clearActiveTimer(): void {
  if (activeTimerId !== null) {
    window.clearInterval(activeTimerId);
    activeTimerId = null;
  }
}

function runSimulationTick(): void {
  const store = useBmsStore.getState();
  if (!store.isRunning) {
    return;
  }

  // Speed 1x / 2x / 4x advances simulated time & smooth random-walk steps per tick.
  // The timer interval itself stays fixed at 3 seconds.
  const nextSimulatedTime =
    store.simulatedTimeMs + BASE_TICK_INTERVAL_MS * store.speedMultiplier;

  for (const meta of EQUIPMENT_CATALOG) {
    const equipmentState = store.equipment[meta.id];
    if (!equipmentState) {
      continue;
    }

    let previousSample = equipmentState.latest;
    let previousStatus = equipmentState.status;
    let finalResult = buildEquipmentSample(
      meta,
      equipmentState.activeScenario,
      nextSimulatedTime,
      previousSample,
      previousStatus,
    );

    for (let step = 1; step < store.speedMultiplier; step += 1) {
      const stepTime =
        store.simulatedTimeMs + BASE_TICK_INTERVAL_MS * (step + 1);
      finalResult = buildEquipmentSample(
        meta,
        equipmentState.activeScenario,
        stepTime,
        previousSample,
        previousStatus,
      );
      previousSample = finalResult.sample;
      previousStatus = finalResult.sample.status;
    }

    store.applyTelemetryTick(
      meta.id,
      finalResult.sample,
      finalResult.conditions,
      nextSimulatedTime,
    );
  }
}

function syncTimerWithStore(): void {
  const { isRunning } = useBmsStore.getState();

  if (!isRunning) {
    clearActiveTimer();
    return;
  }

  if (activeTimerId === null) {
    activeTimerId = window.setInterval(runSimulationTick, BASE_TICK_INTERVAL_MS);
  }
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
}
