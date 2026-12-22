export type EquipmentGroup = 'electrical' | 'utilities';

export type EquipmentType =
  | 'mdp'
  | 'sdp'
  | 'power-meter'
  | 'generator'
  | 'solar-pv'
  | 'chiller'
  | 'pump'
  | 'water-tank'
  | 'cooling-tower'
  | 'hvac';

export type EquipmentStatus = 'normal' | 'warning' | 'critical' | 'offline';

export type FaultScenario =
  | 'none'
  | 'warning'
  | 'high-energy-consumption'
  | 'chiller-high-temperature'
  | 'water-pump-failure'
  | 'low-water-tank-level'
  | 'abnormal-electrical-current'
  | 'equipment-offline';

export type AlarmSeverity = 'critical' | 'major' | 'minor' | 'warning';

export type SimulationSpeed = 1 | 2 | 4;

export interface EquipmentMeta {
  readonly id: string;
  readonly name: string;
  readonly type: EquipmentType;
  readonly group: EquipmentGroup;
  readonly location: string;
  readonly floorLabel: string;
  readonly position3D: readonly [number, number, number];
}

export interface TelemetryMetric {
  readonly label: string;
  readonly value: number;
  readonly unit: string;
  readonly decimals?: number;
}

export interface PumpTelemetry {
  readonly timestamp: number;
  readonly flowRateLpm: number;
  readonly pressureBar: number;
  readonly frequencyHz: number;
  readonly powerKw?: number;
  readonly status: EquipmentStatus;
}

export interface EquipmentTelemetryValues {
  readonly power?: number;
  readonly temperature?: number;
  readonly pressure?: number;
  readonly flowRateLpm?: number;
  readonly frequencyHz?: number;
  readonly levelPct?: number;
  readonly volumeM3?: number;
  readonly currentPct?: number;
  readonly demandPct?: number;
  readonly voltageV?: number;
  readonly powerFactor?: number;
  readonly thdPct?: number;
  readonly fuelPct?: number;
  readonly cop?: number;
  readonly fanPct?: number;
  readonly humidityPct?: number;
  readonly airflowCfm?: number;
  readonly irradianceWm2?: number;
  readonly isOnline: boolean;
  readonly status: EquipmentStatus;
}

export interface TelemetryRecord {
  readonly id: string;
  readonly deviceName: string;
  readonly telemetry: EquipmentTelemetryValues;
}

export interface EquipmentTelemetry {
  readonly timestamp: number;
  readonly status: EquipmentStatus;
  readonly primaryLabel: string;
  readonly primaryValue: number;
  readonly primaryUnit: string;
  readonly secondaryLabel?: string;
  readonly secondaryValue?: number;
  readonly secondaryUnit?: string;
  readonly metrics: readonly TelemetryMetric[];
  readonly raw: EquipmentTelemetryValues;
  readonly pump?: PumpTelemetry;
}

export interface EquipmentState {
  readonly meta: EquipmentMeta;
  readonly status: EquipmentStatus;
  readonly activeScenario: FaultScenario;
  readonly latest: EquipmentTelemetry;
  readonly history: readonly EquipmentTelemetry[];
}

export interface AlarmEntry {
  readonly id: string;
  readonly equipmentId: string;
  readonly equipmentName: string;
  readonly group: EquipmentGroup;
  readonly causeKey: string;
  readonly severity: AlarmSeverity;
  readonly message: string;
  readonly triggeredAt: number;
  readonly clearedAt: number | null;
  readonly acknowledged: boolean;
}

export interface FaultScenarioDefinition {
  readonly id: Exclude<FaultScenario, 'none'>;
  readonly label: string;
  readonly description: string;
  readonly defaultEquipmentId: string;
  readonly allowedTypes: readonly EquipmentType[];
}
