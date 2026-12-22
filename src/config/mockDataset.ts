import type { EquipmentState, TelemetryRecord } from '../types/bms';
import { toTelemetryRecord } from '../simulation/pumpSimulator';

export interface EnergySeriesPoint {
  readonly label: string;
  readonly energyKwh: number;
  readonly solarKwh: number;
}

/**
 * Deterministic daily energy consumption mock dataset (kWh) for hotel operations.
 * Mirrors typical 24-hour hospitality load curve with daytime chiller & peak evening demand.
 */
export const DAILY_ENERGY_MOCK: readonly EnergySeriesPoint[] = [
  { label: '00:00', energyKwh: 215, solarKwh: 0 },
  { label: '02:00', energyKwh: 192, solarKwh: 0 },
  { label: '04:00', energyKwh: 185, solarKwh: 0 },
  { label: '06:00', energyKwh: 248, solarKwh: 14 },
  { label: '08:00', energyKwh: 326, solarKwh: 48 },
  { label: '10:00', energyKwh: 388, solarKwh: 74 },
  { label: '12:00', energyKwh: 412, solarKwh: 82 },
  { label: '14:00', energyKwh: 428, solarKwh: 76 },
  { label: '16:00', energyKwh: 396, solarKwh: 42 },
  { label: '18:00', energyKwh: 442, solarKwh: 8 },
  { label: '20:00', energyKwh: 418, solarKwh: 0 },
  { label: '22:00', energyKwh: 305, solarKwh: 0 },
];

export const MONTHLY_ENERGY_MOCK: readonly EnergySeriesPoint[] = [
  { label: 'Jan', energyKwh: 118400, solarKwh: 10200 },
  { label: 'Feb', energyKwh: 109200, solarKwh: 9800 },
  { label: 'Mar', energyKwh: 121800, solarKwh: 11400 },
  { label: 'Apr', energyKwh: 126500, solarKwh: 12100 },
  { label: 'May', energyKwh: 132400, solarKwh: 12800 },
  { label: 'Jun', energyKwh: 129100, solarKwh: 12200 },
  { label: 'Jul', energyKwh: 134800, solarKwh: 12900 },
  { label: 'Aug', energyKwh: 138200, solarKwh: 13100 },
  { label: 'Sep', energyKwh: 128900, solarKwh: 12400 },
  { label: 'Oct', energyKwh: 125300, solarKwh: 11600 },
  { label: 'Nov', energyKwh: 120700, solarKwh: 10900 },
  { label: 'Dec', energyKwh: 131600, solarKwh: 11200 },
];

export interface ExportableDataset {
  readonly exportedAt: string;
  readonly source: string;
  readonly totalEnergyTodayKwh: number;
  readonly dailyEnergy: readonly EnergySeriesPoint[];
  readonly monthlyEnergy: readonly EnergySeriesPoint[];
  readonly liveSnapshot: readonly TelemetryRecord[];
}

export function buildExportableDataset(
  equipmentMap: Readonly<Record<string, EquipmentState>>,
  totalEnergyTodayKwh: number,
): ExportableDataset {
  return {
    exportedAt: new Date().toISOString(),
    source: 'HotelBMS — JJT Automation Simulation Engine',
    totalEnergyTodayKwh,
    dailyEnergy: DAILY_ENERGY_MOCK,
    monthlyEnergy: MONTHLY_ENERGY_MOCK,
    liveSnapshot: Object.values(equipmentMap).map((item) => toTelemetryRecord(item)),
  };
}

export function triggerJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
