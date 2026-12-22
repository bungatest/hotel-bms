import type { EquipmentMeta } from '../types/bms';

export const PUMP_01_ID = 'pump-01';

export const EQUIPMENT_CATALOG: readonly EquipmentMeta[] = [
  {
    id: PUMP_01_ID,
    name: 'Pump-01',
    type: 'pump',
    location: 'Basement Mechanical Room A',
    position3D: [0, 0.75, 0],
  },
];

export const MAX_HISTORY_POINTS = 60;
export const BASE_TICK_INTERVAL_MS = 3000;
export const SIMULATION_SPEED_OPTIONS = [0.5, 1, 2, 4] as const;
