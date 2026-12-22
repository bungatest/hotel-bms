import { SIMULATION_THRESHOLDS } from '../config/simulationThresholds';
import type {
  AlarmEntry,
  AlarmSeverity,
  EquipmentMeta,
  EquipmentStatus,
  EquipmentTelemetryValues,
} from '../types/bms';

export interface EvaluatedCondition {
  readonly causeKey: string;
  readonly severity: AlarmSeverity;
  readonly message: string;
}

export interface EvaluationResult {
  readonly status: EquipmentStatus;
  readonly conditions: readonly EvaluatedCondition[];
}

function highSeverityWithHysteresis(
  value: number,
  warningThreshold: number,
  criticalThreshold: number,
  hysteresis: number,
  previousStatus: EquipmentStatus,
): 'normal' | 'warning' | 'critical' {
  const critExit = criticalThreshold - hysteresis;
  const warnExit = warningThreshold - hysteresis;

  if (value > criticalThreshold) {
    return 'critical';
  }
  if (previousStatus === 'critical' && value > critExit) {
    return 'critical';
  }
  if (value > warningThreshold) {
    return 'warning';
  }
  if (
    (previousStatus === 'warning' || previousStatus === 'critical') &&
    value > warnExit
  ) {
    return 'warning';
  }
  return 'normal';
}

function lowSeverityWithHysteresis(
  value: number,
  warningThreshold: number,
  criticalThreshold: number,
  hysteresis: number,
  previousStatus: EquipmentStatus,
): 'normal' | 'warning' | 'critical' {
  const critExit = criticalThreshold + hysteresis;
  const warnExit = warningThreshold + hysteresis;

  if (value < criticalThreshold) {
    return 'critical';
  }
  if (previousStatus === 'critical' && value < critExit) {
    return 'critical';
  }
  if (value < warningThreshold) {
    return 'warning';
  }
  if (
    (previousStatus === 'warning' || previousStatus === 'critical') &&
    value < warnExit
  ) {
    return 'warning';
  }
  return 'normal';
}

function worseStatus(
  a: EquipmentStatus,
  b: EquipmentStatus,
): EquipmentStatus {
  const rank: Readonly<Record<EquipmentStatus, number>> = {
    normal: 0,
    warning: 1,
    critical: 2,
    offline: 3,
  };
  return rank[b] > rank[a] ? b : a;
}

export function evaluateEquipmentTelemetry(
  meta: EquipmentMeta,
  values: Omit<EquipmentTelemetryValues, 'status'>,
  previousStatus: EquipmentStatus = 'normal',
): EvaluationResult {
  if (!values.isOnline) {
    return {
      status: 'offline',
      conditions: [
        {
          causeKey: 'equipment-offline',
          severity: 'major',
          message: `${meta.name} offline: komunikasi atau suplai daya terputus.`,
        },
      ],
    };
  }

  let status: EquipmentStatus = 'normal';
  const conditions: EvaluatedCondition[] = [];

  switch (meta.type) {
    case 'chiller': {
      const temp = values.temperature;
      if (temp !== undefined) {
        const level = highSeverityWithHysteresis(
          temp,
          SIMULATION_THRESHOLDS.chillerTemp.warningHigh,
          SIMULATION_THRESHOLDS.chillerTemp.criticalHigh,
          SIMULATION_THRESHOLDS.chillerTemp.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, level);
        if (level !== 'normal') {
          conditions.push({
            causeKey: 'chiller-high-temperature',
            severity: level === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} outlet temperature tinggi (${temp.toFixed(1)} °C).`,
          });
        }
      }
      break;
    }

    case 'water-tank': {
      const pct = values.levelPct;
      if (pct !== undefined) {
        const level = lowSeverityWithHysteresis(
          pct,
          SIMULATION_THRESHOLDS.waterTankLevel.warningLow,
          SIMULATION_THRESHOLDS.waterTankLevel.criticalLow,
          SIMULATION_THRESHOLDS.waterTankLevel.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, level);
        if (level !== 'normal') {
          conditions.push({
            causeKey: 'low-water-tank-level',
            severity: level === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} level air rendah (${pct.toFixed(1)}%).`,
          });
        }
      }
      break;
    }

    case 'pump': {
      const flow = values.flowRateLpm ?? 0;
      const pressure = values.pressure ?? 0;
      const freq = values.frequencyHz ?? 0;

      const flowLevel = lowSeverityWithHysteresis(
        flow,
        SIMULATION_THRESHOLDS.pump.flowWarningLow,
        SIMULATION_THRESHOLDS.pump.flowCriticalLow,
        SIMULATION_THRESHOLDS.pump.flowHysteresis,
        previousStatus,
      );
      const pressureLevel = lowSeverityWithHysteresis(
        pressure,
        SIMULATION_THRESHOLDS.pump.pressureWarningLow,
        SIMULATION_THRESHOLDS.pump.pressureCriticalLow,
        SIMULATION_THRESHOLDS.pump.pressureHysteresis,
        previousStatus,
      );
      const freqLevel = lowSeverityWithHysteresis(
        freq,
        SIMULATION_THRESHOLDS.pump.freqWarningLow,
        SIMULATION_THRESHOLDS.pump.freqCriticalLow,
        SIMULATION_THRESHOLDS.pump.freqHysteresis,
        previousStatus,
      );

      const combined = worseStatus(worseStatus(flowLevel, pressureLevel), freqLevel);
      status = worseStatus(status, combined);

      if (combined !== 'normal') {
        conditions.push({
          causeKey: 'water-pump-failure',
          severity: combined === 'critical' ? 'critical' : 'warning',
          message: `${meta.name} abnormal (flow ${flow.toFixed(0)} L/min, tekanan ${pressure.toFixed(1)} bar, ${freq.toFixed(0)} Hz).`,
        });
      }
      break;
    }

    case 'mdp': {
      const demandPct = values.demandPct;
      if (demandPct !== undefined) {
        const demandLevel = highSeverityWithHysteresis(
          demandPct,
          SIMULATION_THRESHOLDS.powerDemandPct.warningHigh,
          SIMULATION_THRESHOLDS.powerDemandPct.criticalHigh,
          SIMULATION_THRESHOLDS.powerDemandPct.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, demandLevel);
        if (demandLevel !== 'normal') {
          conditions.push({
            causeKey: 'high-energy-consumption',
            severity: demandLevel === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} konsumsi daya tinggi (${demandPct.toFixed(1)}% dari batas demand).`,
          });
        }
      }

      const currentPct = values.currentPct;
      if (currentPct !== undefined) {
        const currentLevel = highSeverityWithHysteresis(
          currentPct,
          SIMULATION_THRESHOLDS.electricalCurrentPct.warningHigh,
          SIMULATION_THRESHOLDS.electricalCurrentPct.criticalHigh,
          SIMULATION_THRESHOLDS.electricalCurrentPct.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, currentLevel);
        if (currentLevel !== 'normal') {
          conditions.push({
            causeKey: 'abnormal-electrical-current',
            severity: currentLevel === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} arus listrik tinggi (${currentPct.toFixed(1)}% dari rating).`,
          });
        }
      }
      break;
    }

    case 'sdp': {
      const currentPct = values.currentPct;
      if (currentPct !== undefined) {
        const currentLevel = highSeverityWithHysteresis(
          currentPct,
          SIMULATION_THRESHOLDS.electricalCurrentPct.warningHigh,
          SIMULATION_THRESHOLDS.electricalCurrentPct.criticalHigh,
          SIMULATION_THRESHOLDS.electricalCurrentPct.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, currentLevel);
        if (currentLevel !== 'normal') {
          conditions.push({
            causeKey: 'abnormal-electrical-current',
            severity: currentLevel === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} arus listrik tidak normal (${currentPct.toFixed(1)}% dari rating).`,
          });
        }
      }
      break;
    }

    case 'power-meter': {
      const demandPct = values.demandPct;
      if (demandPct !== undefined) {
        const demandLevel = highSeverityWithHysteresis(
          demandPct,
          SIMULATION_THRESHOLDS.powerDemandPct.warningHigh,
          SIMULATION_THRESHOLDS.powerDemandPct.criticalHigh,
          SIMULATION_THRESHOLDS.powerDemandPct.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, demandLevel);
        if (demandLevel !== 'normal') {
          conditions.push({
            causeKey: 'high-energy-consumption',
            severity: demandLevel === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} demand daya tinggi (${demandPct.toFixed(1)}% dari batas).`,
          });
        }
      }

      const thd = values.thdPct;
      if (thd !== undefined) {
        const thdLevel = highSeverityWithHysteresis(
          thd,
          SIMULATION_THRESHOLDS.powerMeterThd.warningHigh,
          SIMULATION_THRESHOLDS.powerMeterThd.criticalHigh,
          SIMULATION_THRESHOLDS.powerMeterThd.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, thdLevel);
        if (thdLevel !== 'normal') {
          conditions.push({
            causeKey: 'power-meter-thd',
            severity: thdLevel === 'critical' ? 'major' : 'minor',
            message: `${meta.name} distorsi harmonisa THD tinggi (${thd.toFixed(1)}%).`,
          });
        }
      }
      break;
    }

    case 'cooling-tower': {
      const temp = values.temperature;
      if (temp !== undefined) {
        const level = highSeverityWithHysteresis(
          temp,
          SIMULATION_THRESHOLDS.coolingTowerTemp.warningHigh,
          SIMULATION_THRESHOLDS.coolingTowerTemp.criticalHigh,
          SIMULATION_THRESHOLDS.coolingTowerTemp.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, level);
        if (level !== 'normal') {
          conditions.push({
            causeKey: 'cooling-tower-high-temp',
            severity: level === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} suhu basin tinggi (${temp.toFixed(1)} °C).`,
          });
        }
      }
      break;
    }

    case 'hvac': {
      const temp = values.temperature;
      if (temp !== undefined) {
        const level = highSeverityWithHysteresis(
          temp,
          SIMULATION_THRESHOLDS.hvacTemp.warningHigh,
          SIMULATION_THRESHOLDS.hvacTemp.criticalHigh,
          SIMULATION_THRESHOLDS.hvacTemp.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, level);
        if (level !== 'normal') {
          conditions.push({
            causeKey: 'hvac-high-temp',
            severity: level === 'critical' ? 'major' : 'warning',
            message: `${meta.name} suhu rata-rata ruang tinggi (${temp.toFixed(1)} °C).`,
          });
        }
      }
      break;
    }

    case 'generator': {
      // Genset standby (power = 0 kW) bukan kondisi abnormal.
      const fuel = values.fuelPct;
      if (fuel !== undefined) {
        const level = lowSeverityWithHysteresis(
          fuel,
          SIMULATION_THRESHOLDS.generatorFuel.warningLow,
          SIMULATION_THRESHOLDS.generatorFuel.criticalLow,
          SIMULATION_THRESHOLDS.generatorFuel.hysteresis,
          previousStatus,
        );
        status = worseStatus(status, level);
        if (level !== 'normal') {
          conditions.push({
            causeKey: 'generator-low-fuel',
            severity: level === 'critical' ? 'critical' : 'warning',
            message: `${meta.name} level bahan bakar rendah (${fuel.toFixed(1)}%).`,
          });
        }
      }
      break;
    }

    case 'solar-pv': {
      // Produksi Solar PV = 0 kW saat malam hari bukan kondisi abnormal.
      break;
    }
  }

  return { status, conditions };
}

export function reconcileEquipmentAlarms(
  existingAlarms: readonly AlarmEntry[],
  meta: EquipmentMeta,
  conditions: readonly EvaluatedCondition[],
  timestamp: number,
  createId: (equipmentId: string, causeKey: string) => string,
): readonly AlarmEntry[] {
  const activeCauseKeys = new Set(conditions.map((condition) => condition.causeKey));
  const existingActiveByCause = new Map<string, AlarmEntry>();

  const updated = existingAlarms.map((alarm) => {
    if (alarm.equipmentId !== meta.id || alarm.clearedAt !== null) {
      return alarm;
    }

    const matchingCondition = conditions.find(
      (condition) => condition.causeKey === alarm.causeKey,
    );

    if (!matchingCondition || !activeCauseKeys.has(alarm.causeKey)) {
      return {
        ...alarm,
        clearedAt: timestamp,
      };
    }

    existingActiveByCause.set(alarm.causeKey, alarm);

    // Update severity/message in-place without creating a duplicate alarm
    if (
      alarm.severity !== matchingCondition.severity ||
      alarm.message !== matchingCondition.message
    ) {
      return {
        ...alarm,
        severity: matchingCondition.severity,
        message: matchingCondition.message,
      };
    }

    return alarm;
  });

  const newAlarms: AlarmEntry[] = [];
  for (const condition of conditions) {
    if (!existingActiveByCause.has(condition.causeKey)) {
      newAlarms.push({
        id: createId(meta.id, condition.causeKey),
        equipmentId: meta.id,
        equipmentName: meta.name,
        group: meta.group,
        causeKey: condition.causeKey,
        severity: condition.severity,
        message: condition.message,
        triggeredAt: timestamp,
        clearedAt: null,
        acknowledged: false,
      });
    }
  }

  if (newAlarms.length === 0) {
    return updated;
  }

  return [...newAlarms, ...updated];
}
