import { create } from 'zustand';
import {
  EQUIPMENT_CATALOG,
  MAX_HISTORY_POINTS,
  PUMP_01_ID,
} from '../config/equipmentCatalog';
import {
  buildEquipmentSample,
  createInitialHistory,
} from '../simulation/pumpSimulator';
import {
  reconcileEquipmentAlarms,
  type EvaluatedCondition,
} from '../simulation/thresholdEvaluator';
import type {
  AlarmEntry,
  EquipmentState,
  EquipmentTelemetry,
  FaultScenario,
  SimulationSpeed,
} from '../types/bms';

function createInitialEquipmentMap(now: number): Record<string, EquipmentState> {
  const initialMap: Record<string, EquipmentState> = {};

  for (const meta of EQUIPMENT_CATALOG) {
    const history = createInitialHistory(meta, 12, now);
    const fallback = buildEquipmentSample(meta, 'none', now).sample;
    const latest = history[history.length - 1] ?? fallback;

    initialMap[meta.id] = {
      meta,
      status: latest.status,
      activeScenario: 'none',
      latest,
      history,
    };
  }

  return initialMap;
}

function appendSample(
  history: readonly EquipmentTelemetry[],
  sample: EquipmentTelemetry,
): readonly EquipmentTelemetry[] {
  const next = [...history, sample];
  if (next.length > MAX_HISTORY_POINTS) {
    return next.slice(next.length - MAX_HISTORY_POINTS);
  }
  return next;
}

export interface BmsStoreState {
  readonly equipment: Readonly<Record<string, EquipmentState>>;
  readonly alarms: readonly AlarmEntry[];
  readonly isRunning: boolean;
  readonly speedMultiplier: SimulationSpeed;
  readonly simulatedTimeMs: number;
  readonly lastTickAt: number;
  readonly tickCount: number;

  readonly applyTelemetryTick: (
    equipmentId: string,
    sample: EquipmentTelemetry,
    conditions: readonly EvaluatedCondition[],
    simulatedTimeMs: number,
  ) => void;
  readonly injectScenario: (equipmentId: string, scenario: FaultScenario) => void;
  readonly clearScenario: (equipmentId: string) => void;
  readonly acknowledgeAlarm: (alarmId: string) => void;
  readonly setIsRunning: (isRunning: boolean) => void;
  readonly toggleRunning: () => void;
  readonly setSpeedMultiplier: (speed: SimulationSpeed) => void;
  readonly resetSimulation: () => void;
}

let alarmSequence = 1;

function nextAlarmId(equipmentId: string, causeKey: string): string {
  const id = `alarm-${equipmentId}-${causeKey}-${alarmSequence}`;
  alarmSequence += 1;
  return id;
}

const initialNow = Date.now();
const initialEquipment = createInitialEquipmentMap(initialNow);
const initialPumpTimestamp =
  initialEquipment[PUMP_01_ID]?.latest.timestamp ?? initialNow;

export const useBmsStore = create<BmsStoreState>((set) => ({
  equipment: initialEquipment,
  alarms: [],
  isRunning: true,
  speedMultiplier: 1,
  simulatedTimeMs: initialPumpTimestamp,
  lastTickAt: initialPumpTimestamp,
  tickCount: 0,

  applyTelemetryTick: (equipmentId, sample, conditions, simulatedTimeMs) => {
    set((state) => {
      const current = state.equipment[equipmentId];
      if (!current) {
        return state;
      }

      const alarms = reconcileEquipmentAlarms(
        state.alarms,
        current.meta,
        conditions,
        simulatedTimeMs,
        nextAlarmId,
      );

      return {
        equipment: {
          ...state.equipment,
          [equipmentId]: {
            ...current,
            status: sample.status,
            latest: sample,
            history: appendSample(current.history, sample),
          },
        },
        alarms,
        simulatedTimeMs,
        lastTickAt: simulatedTimeMs,
        tickCount: state.tickCount + 1,
      };
    });
  },

  // Works immediately without waiting for the next 3s tick, including while paused.
  injectScenario: (equipmentId, scenario) => {
    set((state) => {
      const current = state.equipment[equipmentId];
      if (!current) {
        return state;
      }

      const timestamp = state.simulatedTimeMs + 1000;
      const { sample, conditions } = buildEquipmentSample(
        current.meta,
        scenario,
        timestamp,
        current.latest,
        current.status,
      );

      const alarms = reconcileEquipmentAlarms(
        state.alarms,
        current.meta,
        conditions,
        timestamp,
        nextAlarmId,
      );

      return {
        equipment: {
          ...state.equipment,
          [equipmentId]: {
            ...current,
            activeScenario: scenario,
            status: sample.status,
            latest: sample,
            history: appendSample(current.history, sample),
          },
        },
        alarms,
        simulatedTimeMs: timestamp,
        lastTickAt: timestamp,
      };
    });
  },

  clearScenario: (equipmentId) => {
    set((state) => {
      const current = state.equipment[equipmentId];
      if (!current) {
        return state;
      }

      const timestamp = state.simulatedTimeMs + 1000;
      const { sample, conditions } = buildEquipmentSample(
        current.meta,
        'none',
        timestamp,
        undefined,
        'normal',
      );

      const alarms = reconcileEquipmentAlarms(
        state.alarms,
        current.meta,
        conditions,
        timestamp,
        nextAlarmId,
      );

      return {
        equipment: {
          ...state.equipment,
          [equipmentId]: {
            ...current,
            activeScenario: 'none',
            status: sample.status,
            latest: sample,
            history: appendSample(current.history, sample),
          },
        },
        alarms,
        simulatedTimeMs: timestamp,
        lastTickAt: timestamp,
      };
    });
  },

  acknowledgeAlarm: (alarmId) => {
    set((state) => ({
      alarms: state.alarms.map((alarm) =>
        alarm.id === alarmId ? { ...alarm, acknowledged: true } : alarm,
      ),
    }));
  },

  setIsRunning: (isRunning) => {
    set({ isRunning });
  },

  toggleRunning: () => {
    set((state) => ({ isRunning: !state.isRunning }));
  },

  setSpeedMultiplier: (speedMultiplier) => {
    set({ speedMultiplier });
  },

  resetSimulation: () => {
    alarmSequence = 1;
    const now = Date.now();
    const freshEquipment = createInitialEquipmentMap(now);
    const freshTimestamp = freshEquipment[PUMP_01_ID]?.latest.timestamp ?? now;

    set({
      equipment: freshEquipment,
      alarms: [],
      isRunning: true,
      speedMultiplier: 1,
      simulatedTimeMs: freshTimestamp,
      lastTickAt: freshTimestamp,
      tickCount: 0,
    });
  },
}));
