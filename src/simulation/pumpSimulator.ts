import { BASE_TICK_INTERVAL_MS } from '../config/equipmentCatalog';
import { SIMULATION_THRESHOLDS } from '../config/simulationThresholds';
import type {
  EquipmentMeta,
  EquipmentState,
  EquipmentStatus,
  EquipmentTelemetry,
  EquipmentTelemetryValues,
  FaultScenario,
  PumpTelemetry,
  TelemetryRecord,
} from '../types/bms';
import {
  evaluateEquipmentTelemetry,
  type EvaluatedCondition,
} from './thresholdEvaluator';

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function randomWalk(
  previous: number,
  target: number,
  stepSize: number,
  min: number,
  max: number,
  decimals: number,
  rng: () => number = Math.random,
): number {
  const drift = (target - previous) * 0.22;
  const noise = (rng() * 2 - 1) * stepSize;
  return roundTo(clamp(previous + drift + noise, min, max), decimals);
}

export interface GeneratedSampleResult {
  readonly sample: EquipmentTelemetry;
  readonly conditions: readonly EvaluatedCondition[];
}

export function buildEquipmentSample(
  meta: EquipmentMeta,
  scenario: FaultScenario,
  timestamp: number,
  previous?: EquipmentTelemetry,
  previousStatus: EquipmentStatus = 'normal',
  rng: () => number = Math.random,
): GeneratedSampleResult {
  const prevRaw = previous?.raw;

  if (scenario === 'equipment-offline') {
    const rawNoStatus: Omit<EquipmentTelemetryValues, 'status'> = {
      power: 0,
      temperature: 0,
      pressure: 0,
      flowRateLpm: 0,
      frequencyHz: 0,
      levelPct: 0,
      currentPct: 0,
      demandPct: 0,
      isOnline: false,
    };
    const evaluated = evaluateEquipmentTelemetry(meta, rawNoStatus, previousStatus);
    const raw: EquipmentTelemetryValues = {
      ...rawNoStatus,
      status: evaluated.status,
    };
    return {
      conditions: evaluated.conditions,
      sample: {
        timestamp,
        status: evaluated.status,
        primaryLabel: previous?.primaryLabel ?? 'Status',
        primaryValue: 0,
        primaryUnit: previous?.primaryUnit ?? '',
        secondaryLabel: previous?.secondaryLabel,
        secondaryValue: 0,
        secondaryUnit: previous?.secondaryUnit,
        metrics: (previous?.metrics ?? []).map((metric) => ({
          ...metric,
          value: 0,
        })),
        raw,
        ...(meta.type === 'pump'
          ? {
              pump: {
                timestamp,
                flowRateLpm: 0,
                pressureBar: 0,
                frequencyHz: 0,
                powerKw: 0,
                status: evaluated.status,
              },
            }
          : {}),
      },
    };
  }

  let rawNoStatus: Omit<EquipmentTelemetryValues, 'status'>;
  let primaryLabel = 'Power';
  let primaryValue = 0;
  let primaryUnit = 'kW';
  let secondaryLabel: string | undefined;
  let secondaryValue: number | undefined;
  let secondaryUnit: string | undefined;
  let metrics: EquipmentTelemetry['metrics'] = [];
  let pump: PumpTelemetry | undefined;

  switch (meta.type) {
    case 'pump': {
      const isFailed = scenario === 'water-pump-failure';
      const isWarn = scenario === 'warning';
      const defaultFlow = meta.id === 'pump-02' ? 430 : 455;
      const defaultPressure = meta.id === 'pump-02' ? 3.8 : 4.1;
      const defaultFreq = meta.id === 'pump-02' ? 44 : 46;

      const flow = isFailed
        ? randomWalk(prevRaw?.flowRateLpm ?? 0, 0, 2.5, 0, 12, 1, rng)
        : isWarn
          ? randomWalk(prevRaw?.flowRateLpm ?? 265, 265, 8, 220, 300, 1, rng)
          : randomWalk(
              prevRaw?.flowRateLpm ?? defaultFlow,
              defaultFlow,
              10,
              SIMULATION_THRESHOLDS.ratings.pumpNominalFlowLpm.min,
              SIMULATION_THRESHOLDS.ratings.pumpNominalFlowLpm.max,
              1,
              rng,
            );
      const pressure = isFailed
        ? randomWalk(prevRaw?.pressure ?? 0.2, 0.1, 0.08, 0, 0.4, 2, rng)
        : isWarn
          ? randomWalk(prevRaw?.pressure ?? 2.0, 2.0, 0.08, 1.6, 2.25, 2, rng)
          : randomWalk(
              prevRaw?.pressure ?? defaultPressure,
              defaultPressure,
              0.14,
              SIMULATION_THRESHOLDS.ratings.pumpNominalPressureBar.min,
              SIMULATION_THRESHOLDS.ratings.pumpNominalPressureBar.max,
              2,
              rng,
            );
      const freq = isFailed
        ? 0
        : isWarn
          ? randomWalk(prevRaw?.frequencyHz ?? 26, 26, 0.8, 20, 28.5, 1, rng)
          : randomWalk(
              prevRaw?.frequencyHz ?? defaultFreq,
              defaultFreq,
              1.1,
              SIMULATION_THRESHOLDS.ratings.pumpNominalFreqHz.min,
              SIMULATION_THRESHOLDS.ratings.pumpNominalFreqHz.max,
              1,
              rng,
            );
      const powerKw = isFailed
        ? 0
        : roundTo(clamp(5.2 + (freq / 50) * 9.5 + (flow - 400) * 0.015, 6, 18), 2);

      rawNoStatus = {
        flowRateLpm: flow,
        pressure,
        frequencyHz: freq,
        power: powerKw,
        isOnline: true,
      };
      primaryLabel = 'Flow Rate';
      primaryValue = flow;
      primaryUnit = 'L/min';
      secondaryLabel = 'Pressure';
      secondaryValue = pressure;
      secondaryUnit = 'bar';
      metrics = [
        { label: 'Flow Rate', value: flow, unit: 'L/min', decimals: 1 },
        { label: 'Pressure', value: pressure, unit: 'bar', decimals: 2 },
        { label: 'Frequency', value: freq, unit: 'Hz', decimals: 1 },
        { label: 'Power', value: powerKw, unit: 'kW', decimals: 2 },
      ];
      pump = {
        timestamp,
        flowRateLpm: flow,
        pressureBar: pressure,
        frequencyHz: freq,
        powerKw,
        status: 'normal',
      };
      break;
    }

    case 'chiller': {
      const isHot = scenario === 'chiller-high-temperature';
      const isWarn = scenario === 'warning';
      const temp = isHot
        ? randomWalk(prevRaw?.temperature ?? 12.6, 12.8, 0.35, 11.4, 15.0, 1, rng)
        : isWarn
          ? randomWalk(prevRaw?.temperature ?? 9.8, 9.8, 0.2, 9.3, 10.6, 1, rng)
          : randomWalk(
              prevRaw?.temperature ?? 7.0,
              7.0,
              0.22,
              SIMULATION_THRESHOLDS.chillerTemp.normalMin,
              SIMULATION_THRESHOLDS.chillerTemp.normalMax,
              1,
              rng,
            );
      const pressure = randomWalk(prevRaw?.pressure ?? 4.5, isHot ? 5.6 : 4.5, 0.12, 3.6, 6.2, 2, rng);
      const power = randomWalk(prevRaw?.power ?? 85.4, isHot ? 118.0 : 85.4, 2.2, 65, 138, 1, rng);
      const cop = roundTo(clamp(isHot ? 2.1 : 5.2 - (temp - 6.0) * 0.25, 1.4, 5.8), 2);

      rawNoStatus = { power, temperature: temp, pressure, cop, isOnline: true };
      primaryLabel = 'Outlet Temp';
      primaryValue = temp;
      primaryUnit = '°C';
      secondaryLabel = 'Power';
      secondaryValue = power;
      secondaryUnit = 'kW';
      metrics = [
        { label: 'Outlet Temp', value: temp, unit: '°C', decimals: 1 },
        { label: 'Power', value: power, unit: 'kW', decimals: 1 },
        { label: 'Pressure', value: pressure, unit: 'bar', decimals: 2 },
        { label: 'COP', value: cop, unit: '', decimals: 2 },
      ];
      break;
    }

    case 'water-tank': {
      const isLow = scenario === 'low-water-tank-level';
      const isWarn = scenario === 'warning';
      const levelPct = isLow
        ? randomWalk(prevRaw?.levelPct ?? 14.0, 13.0, 0.9, 6, 18.5, 1, rng)
        : isWarn
          ? randomWalk(prevRaw?.levelPct ?? 33.0, 33.0, 1.0, 25, 38, 1, rng)
          : randomWalk(
              prevRaw?.levelPct ?? 78.0,
              78.0,
              1.4,
              SIMULATION_THRESHOLDS.waterTankLevel.normalMin,
              SIMULATION_THRESHOLDS.waterTankLevel.normalMax,
              1,
              rng,
            );
      // Volume calculated strictly from level (%) × tank capacity (m³).
      const volumeM3 = roundTo(
        (levelPct / 100) * SIMULATION_THRESHOLDS.ratings.waterTankCapacityM3,
        1,
      );
      const outlet = randomWalk(44, 44, 3.2, 20, 68, 1, rng);

      rawNoStatus = { levelPct, volumeM3, flowRateLpm: outlet, isOnline: true };
      primaryLabel = 'Water Level';
      primaryValue = levelPct;
      primaryUnit = '%';
      secondaryLabel = 'Volume';
      secondaryValue = volumeM3;
      secondaryUnit = 'm³';
      metrics = [
        { label: 'Water Level', value: levelPct, unit: '%', decimals: 1 },
        { label: 'Volume', value: volumeM3, unit: 'm³', decimals: 1 },
        { label: 'Capacity', value: SIMULATION_THRESHOLDS.ratings.waterTankCapacityM3, unit: 'm³', decimals: 0 },
      ];
      break;
    }

    case 'mdp': {
      const isHighDemand = scenario === 'high-energy-consumption';
      const isHighCurrent = scenario === 'abnormal-electrical-current';
      const limitKw = SIMULATION_THRESHOLDS.ratings.mdpDemandLimitKw;

      const demandPct = isHighDemand
        ? randomWalk(prevRaw?.demandPct ?? 107, 108, 1.8, 102, 118, 1, rng)
        : isHighCurrent
          ? randomWalk(prevRaw?.demandPct ?? 88, 88, 1.4, 82, 92, 1, rng)
          : randomWalk(prevRaw?.demandPct ?? 69, 69, 1.6, 54, 80, 1, rng);
      const power = roundTo((demandPct / 100) * limitKw, 1);
      const currentPct = isHighCurrent
        ? randomWalk(prevRaw?.currentPct ?? 98, 99, 1.2, 96, 112, 1, rng)
        : roundTo(clamp(demandPct * 0.96, 40, 110), 1);
      const voltageV = randomWalk(prevRaw?.voltageV ?? 398, 398, 1.5, 385, 412, 1, rng);
      const pf = randomWalk(prevRaw?.powerFactor ?? 0.94, isHighDemand ? 0.85 : 0.94, 0.01, 0.78, 0.99, 2, rng);

      rawNoStatus = { power, demandPct, currentPct, voltageV, powerFactor: pf, isOnline: true };
      primaryLabel = 'Active Power';
      primaryValue = power;
      primaryUnit = 'kW';
      secondaryLabel = 'Current';
      secondaryValue = currentPct;
      secondaryUnit = '%';
      metrics = [
        { label: 'Active Power', value: power, unit: 'kW', decimals: 1 },
        { label: 'Demand Limit', value: demandPct, unit: '%', decimals: 1 },
        { label: 'Current', value: currentPct, unit: '%', decimals: 1 },
        { label: 'Voltage L-L', value: voltageV, unit: 'V', decimals: 1 },
        { label: 'Frequency', value: 50.0, unit: 'Hz', decimals: 2 },
        { label: 'Power Factor', value: pf, unit: '', decimals: 2 },
        { label: 'Energy Today', value: roundTo(power * 11.4, 0), unit: 'kWh', decimals: 0 },
      ];
      break;
    }

    case 'sdp': {
      const isHighCurrent = scenario === 'abnormal-electrical-current';
      const currentPct = isHighCurrent
        ? randomWalk(prevRaw?.currentPct ?? 99, 101, 1.4, 96, 115, 1, rng)
        : randomWalk(prevRaw?.currentPct ?? 58, 58, 1.8, 42, 74, 1, rng);
      const currentA = roundTo((currentPct / 100) * SIMULATION_THRESHOLDS.ratings.sdpCurrentRatingA, 1);
      const power = roundTo(currentA * 0.62, 1);
      const temp = randomWalk(prevRaw?.temperature ?? 42, isHighCurrent ? 68 : 42, 1.2, 32, 78, 1, rng);

      rawNoStatus = { power, currentPct, temperature: temp, isOnline: true };
      primaryLabel = 'Current';
      primaryValue = currentPct;
      primaryUnit = '%';
      secondaryLabel = 'Panel Temp';
      secondaryValue = temp;
      secondaryUnit = '°C';
      metrics = [
        { label: 'Current', value: currentPct, unit: '%', decimals: 1 },
        { label: 'Current Load', value: currentA, unit: 'A', decimals: 1 },
        { label: 'Active Power', value: power, unit: 'kW', decimals: 1 },
        { label: 'Voltage L-L', value: 396.5, unit: 'V', decimals: 1 },
        { label: 'Frequency', value: 50.0, unit: 'Hz', decimals: 2 },
        { label: 'Energy Today', value: roundTo(power * 10.2, 0), unit: 'kWh', decimals: 0 },
        { label: 'Panel Temp', value: temp, unit: '°C', decimals: 1 },
      ];
      break;
    }

    case 'power-meter': {
      const isHighDemand = scenario === 'high-energy-consumption';
      const limitKw = SIMULATION_THRESHOLDS.ratings.powerMeterDemandLimitKw;
      const demandPct = isHighDemand
        ? randomWalk(prevRaw?.demandPct ?? 106, 107, 1.6, 102, 116, 1, rng)
        : randomWalk(prevRaw?.demandPct ?? 70, 70, 1.5, 55, 81, 1, rng);
      const power = roundTo((demandPct / 100) * limitKw, 1);
      const frequencyHz = randomWalk(prevRaw?.frequencyHz ?? 50.0, 50.0, 0.08, 49.5, 50.5, 2, rng);
      const thdPct = randomWalk(prevRaw?.thdPct ?? 2.8, isHighDemand ? 4.4 : 2.8, 0.2, 1.5, 4.9, 1, rng);

      rawNoStatus = { power, demandPct, frequencyHz, thdPct, isOnline: true };
      primaryLabel = 'Demand';
      primaryValue = power;
      primaryUnit = 'kW';
      secondaryLabel = 'Demand %';
      secondaryValue = demandPct;
      secondaryUnit = '%';
      metrics = [
        { label: 'Demand', value: power, unit: 'kW', decimals: 1 },
        { label: 'Demand Limit', value: demandPct, unit: '%', decimals: 1 },
        { label: 'Frequency', value: frequencyHz, unit: 'Hz', decimals: 2 },
        { label: 'THD', value: thdPct, unit: '%', decimals: 1 },
      ];
      break;
    }

    case 'generator': {
      // Standby (0 kW) adalah kondisi NORMAL.
      const isWarn = scenario === 'warning';
      const fuelPct = isWarn
        ? randomWalk(prevRaw?.fuelPct ?? 24, 24, 0.4, 18, 28, 1, rng)
        : randomWalk(prevRaw?.fuelPct ?? 84, 84, 0.15, 78, 88, 1, rng);
      const voltageV = randomWalk(prevRaw?.voltageV ?? 398.5, 398.5, 1.2, 390, 405, 1, rng);
      const frequencyHz = randomWalk(prevRaw?.frequencyHz ?? 50.0, 50.0, 0.05, 49.8, 50.2, 2, rng);

      rawNoStatus = { power: 0, fuelPct, voltageV, frequencyHz, isOnline: true };
      primaryLabel = 'Power';
      primaryValue = 0;
      primaryUnit = 'kW';
      secondaryLabel = 'Voltage';
      secondaryValue = voltageV;
      secondaryUnit = 'V';
      metrics = [
        { label: 'Voltage', value: voltageV, unit: 'V', decimals: 1 },
        { label: 'Frequency', value: frequencyHz, unit: 'Hz', decimals: 2 },
        { label: 'Power (Standby)', value: 0, unit: 'kW', decimals: 1 },
        { label: 'Fuel Level', value: fuelPct, unit: '%', decimals: 1 },
      ];
      break;
    }

    case 'solar-pv': {
      // Siklus siang/malam dari timestamp; produksi 0 kW di malam hari tetap NORMAL.
      const hour = new Date(timestamp).getHours();
      const isNight = hour < 6 || hour >= 18;
      const irradiance = isNight
        ? 0
        : randomWalk(prevRaw?.irradianceWm2 ?? 740, 740, 28, 280, 980, 0, rng);
      const power = isNight ? 0 : roundTo((irradiance / 1000) * 86, 1);

      rawNoStatus = { power, irradianceWm2: irradiance, isOnline: true };
      primaryLabel = 'Generation';
      primaryValue = power;
      primaryUnit = 'kW';
      secondaryLabel = 'Irradiance';
      secondaryValue = irradiance;
      secondaryUnit = 'W/m²';
      metrics = [
        { label: 'Generation', value: power, unit: 'kW', decimals: 1 },
        { label: 'Irradiance', value: irradiance, unit: 'W/m²', decimals: 0 },
        { label: 'Mode', value: isNight ? 0 : 1, unit: isNight ? 'Night' : 'Day', decimals: 0 },
      ];
      break;
    }

    case 'cooling-tower': {
      const isWarn = scenario === 'warning';
      const temp = isWarn
        ? randomWalk(prevRaw?.temperature ?? 34.8, 34.8, 0.3, 33.4, 37.2, 1, rng)
        : randomWalk(prevRaw?.temperature ?? 27.6, 27.6, 0.35, 25.0, 30.0, 1, rng);
      const fanPct = randomWalk(prevRaw?.fanPct ?? 72, 72, 2.5, 50, 88, 0, rng);
      const flow = randomWalk(prevRaw?.flowRateLpm ?? 440, 440, 10, 390, 495, 0, rng);

      rawNoStatus = { temperature: temp, fanPct, flowRateLpm: flow, isOnline: true };
      primaryLabel = 'Basin Temp';
      primaryValue = temp;
      primaryUnit = '°C';
      secondaryLabel = 'Fan Speed';
      secondaryValue = fanPct;
      secondaryUnit = '%';
      metrics = [
        { label: 'Basin Temp', value: temp, unit: '°C', decimals: 1 },
        { label: 'Fan Speed', value: fanPct, unit: '%', decimals: 0 },
        { label: 'Water Flow', value: flow, unit: 'L/min', decimals: 0 },
      ];
      break;
    }

    case 'hvac': {
      const isWarn = scenario === 'warning';
      const temp = isWarn
        ? randomWalk(prevRaw?.temperature ?? 26.4, 26.4, 0.2, 25.8, 27.6, 1, rng)
        : randomWalk(prevRaw?.temperature ?? 22.3, 22.3, 0.2, 21.0, 24.0, 1, rng);
      const humidityPct = randomWalk(prevRaw?.humidityPct ?? 52, 52, 1.2, 44, 60, 1, rng);
      const airflowCfm = randomWalk(prevRaw?.airflowCfm ?? 1860, 1860, 45, 1600, 2150, 0, rng);

      rawNoStatus = { temperature: temp, humidityPct, airflowCfm, isOnline: true };
      primaryLabel = 'Avg Room Temp';
      primaryValue = temp;
      primaryUnit = '°C';
      secondaryLabel = 'Humidity';
      secondaryValue = humidityPct;
      secondaryUnit = '%';
      metrics = [
        { label: 'Avg Room Temp', value: temp, unit: '°C', decimals: 1 },
        { label: 'Humidity', value: humidityPct, unit: '%', decimals: 1 },
        { label: 'Airflow', value: airflowCfm, unit: 'CFM', decimals: 0 },
      ];
      break;
    }
  }

  const evaluated = evaluateEquipmentTelemetry(meta, rawNoStatus, previousStatus);
  const raw: EquipmentTelemetryValues = {
    ...rawNoStatus,
    status: evaluated.status,
  };

  return {
    conditions: evaluated.conditions,
    sample: {
      timestamp,
      status: evaluated.status,
      primaryLabel,
      primaryValue,
      primaryUnit,
      secondaryLabel,
      secondaryValue,
      secondaryUnit,
      metrics,
      raw,
      ...(pump ? { pump: { ...pump, status: evaluated.status } } : {}),
    },
  };
}

export function createInitialHistory(
  meta: EquipmentMeta,
  count: number = 12,
  now: number = Date.now(),
): readonly EquipmentTelemetry[] {
  const samples: EquipmentTelemetry[] = [];
  let previous: EquipmentTelemetry | undefined;

  for (let i = count - 1; i >= 0; i -= 1) {
    const timestamp = now - i * BASE_TICK_INTERVAL_MS;
    const { sample } = buildEquipmentSample(
      meta,
      'none',
      timestamp,
      previous,
      previous?.status ?? 'normal',
    );
    samples.push(sample);
    previous = sample;
  }

  return samples;
}

export function toTelemetryRecord(state: EquipmentState): TelemetryRecord {
  return {
    id: state.meta.id,
    deviceName: state.meta.name,
    telemetry: state.latest.raw,
  };
}
