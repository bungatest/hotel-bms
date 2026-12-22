import { create } from 'zustand';
import {
  EQUIPMENT_CATALOG,
  MAX_HISTORY_POINTS,
  PUMP_01_ID,
} from '../config/equipmentCatalog';
import {
  createInitialPumpHistory,
  generatePumpSample,
} from '../simulation/pumpSimulator';
import type {
  AlarmEntry,
  EquipmentState,
  FaultMode,
  PumpTelemetry,
  SimulationSpeed,
} from '../types/bms';

function createInitialEquipmentMap(): Record<string, EquipmentState<PumpTelemetry>> {
  const now = Date.now();
  const initialMap: Record<string, EquipmentState<PumpTelemetry>> = {};

  for (const meta of EQUIPMENT_CATALOG) {
    const history = createInitialPumpHistory(12, now);
    const fallbackLatest: PumpTelemetry = {
      timestamp: now,
      flowRateLpm: 328,
      pressureBar: 4.1,
      frequencyHz: 50,
      powerKw: 11.8,
      status: 'normal',
    };
    const latest = history[history.length - 1] ?? fallbackLatest;

    initialMap[meta.id] = {
      meta,
      status: latest.status,
      faultMode: 'none',
      latest,
      history,
    };
  }

  return initialMap;
}

function appendSample(
  history: readonly PumpTelemetry[],
  sample: PumpTelemetry,
): readonly PumpTelemetry[] {
  const next = [...history, sample];
  if (next.length > MAX_HISTORY_POINTS) {
    return next.slice(next.length - MAX_HISTORY_POINTS);
  }
  return next;
}

export interface BmsStoreState {
  readonly equipment: Readonly<Record<string, EquipmentState<PumpTelemetry>>>;
  readonly alarms: readonly AlarmEntry[];
  readonly isRunning: boolean;
  readonly speedMultiplier: SimulationSpeed;
  readonly lastTickAt: number;
  readonly tickCount: number;

  readonly applyTelemetryTick: (equipmentId: string, sample: PumpTelemetry) => void;
  readonly injectFault: (equipmentId: string, mode: FaultMode) => void;
  readonly resetFault: (equipmentId: string) => void;
  readonly acknowledgeAlarm: (alarmId: string) => void;
  readonly setIsRunning: (isRunning: boolean) => void;
  readonly toggleRunning: () => void;
  readonly setSpeedMultiplier: (speed: SimulationSpeed) => void;
  readonly resetSimulation: () => void;
}

let alarmSequence = 1;

function nextAlarmId(equipmentId: string): string {
  const id = `alarm-${equipmentId}-${alarmSequence}`;
  alarmSequence += 1;
  return id;
}

const initialEquipment = createInitialEquipmentMap();
const initialPumpTimestamp = initialEquipment[PUMP_01_ID]?.latest.timestamp ?? Date.now();

export const useBmsStore = create<BmsStoreState>((set) => ({
  equipment: initialEquipment,
  alarms: [],
  isRunning: true,
  speedMultiplier: 1,
  lastTickAt: initialPumpTimestamp,
  tickCount: 0,

  applyTelemetryTick: (equipmentId, sample) => {
    set((state) => {
      const current = state.equipment[equipmentId];
      if (!current) {
        return state;
      }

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
        lastTickAt: sample.timestamp,
        tickCount: state.tickCount + 1,
      };
    });
  },

  injectFault: (equipmentId, mode) => {
    if (mode === 'none') {
      return;
    }

    set((state) => {
      const current = state.equipment[equipmentId];
      if (!current || current.faultMode === mode) {
        return state;
      }

      const now = Date.now();
      const faultSample = generatePumpSample(mode, now);

      const newAlarm: AlarmEntry = {
        id: nextAlarmId(equipmentId),
        equipmentId: current.meta.id,
        equipmentName: current.meta.name,
        severity: 'critical',
        message: `${current.meta.name} Failure: flow & pressure dropped, frequency tripped to 0 Hz.`,
        triggeredAt: now,
        clearedAt: null,
        acknowledged: false,
      };

      return {
        equipment: {
          ...state.equipment,
          [equipmentId]: {
            ...current,
            faultMode: mode,
            status: faultSample.status,
            latest: faultSample,
            history: appendSample(current.history, faultSample),
          },
        },
        alarms: [newAlarm, ...state.alarms],
        lastTickAt: now,
      };
    });
  },

  resetFault: (equipmentId) => {
    set((state) => {
      const current = state.equipment[equipmentId];
      if (!current) {
        return state;
      }

      const now = Date.now();
      const recoveredSample = generatePumpSample('none', now);

      const updatedAlarms = state.alarms.map((alarm) => {
        if (alarm.equipmentId === equipmentId && alarm.clearedAt === null) {
          return {
            ...alarm,
            clearedAt: now,
          };
        }
        return alarm;
      });

      return {
        equipment: {
          ...state.equipment,
          [equipmentId]: {
            ...current,
            faultMode: 'none',
            status: recoveredSample.status,
            latest: recoveredSample,
            history: appendSample(current.history, recoveredSample),
          },
        },
        alarms: updatedAlarms,
        lastTickAt: now,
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
    const freshEquipment = createInitialEquipmentMap();
    const freshTimestamp = freshEquipment[PUMP_01_ID]?.latest.timestamp ?? Date.now();

    set({
      equipment: freshEquipment,
      alarms: [],
      isRunning: true,
      speedMultiplier: 1,
      lastTickAt: freshTimestamp,
      tickCount: 0,
    });
  },
}));
