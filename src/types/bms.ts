export type EquipmentType =
  | 'mdp'
  | 'sdp'
  | 'chiller'
  | 'pump'
  | 'water-tank'
  | 'cooling-tower'
  | 'generator'
  | 'hvac';

export type EquipmentStatus = 'normal' | 'warning' | 'critical' | 'offline';

export type FaultMode = 'none' | 'failure';

export type AlarmSeverity = 'critical' | 'major' | 'minor' | 'warning';

export type SimulationSpeed = 0.5 | 1 | 2 | 4;

export interface EquipmentMeta {
  readonly id: string;
  readonly name: string;
  readonly type: EquipmentType;
  readonly location: string;
  readonly position3D: readonly [number, number, number];
}

export interface PumpTelemetry {
  readonly timestamp: number;
  readonly flowRateLpm: number;
  readonly pressureBar: number;
  readonly frequencyHz: number;
  readonly powerKw?: number;
  readonly status: EquipmentStatus;
}

export interface EquipmentState<TTelemetry = PumpTelemetry> {
  readonly meta: EquipmentMeta;
  readonly status: EquipmentStatus;
  readonly faultMode: FaultMode;
  readonly latest: TTelemetry;
  readonly history: readonly TTelemetry[];
}

export interface AlarmEntry {
  readonly id: string;
  readonly equipmentId: string;
  readonly equipmentName: string;
  readonly severity: AlarmSeverity;
  readonly message: string;
  readonly triggeredAt: number;
  readonly clearedAt: number | null;
  readonly acknowledged: boolean;
}
