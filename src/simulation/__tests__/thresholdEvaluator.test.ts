import { describe, expect, it } from 'vitest';
import { EQUIPMENT_CATALOG } from '../../config/equipmentCatalog';
import {
  buildEquipmentSample,
  toTelemetryRecord,
} from '../pumpSimulator';
import {
  evaluateEquipmentTelemetry,
  reconcileEquipmentAlarms,
} from '../thresholdEvaluator';
import type { AlarmEntry, EquipmentMeta, FaultScenario } from '../../types/bms';

function getMeta(id: string): EquipmentMeta {
  const found = EQUIPMENT_CATALOG.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Equipment ${id} not found in catalog`);
  }
  return found;
}

describe('evaluateEquipmentTelemetry thresholds & hysteresis', () => {
  it('evaluates chiller outlet temperature with hysteresis', () => {
    const chiller = getMeta('chiller-01');

    expect(
      evaluateEquipmentTelemetry(chiller, { isOnline: true, temperature: 7.2 }, 'normal').status,
    ).toBe('normal');

    expect(
      evaluateEquipmentTelemetry(chiller, { isOnline: true, temperature: 9.4 }, 'normal').status,
    ).toBe('warning');

    expect(
      evaluateEquipmentTelemetry(chiller, { isOnline: true, temperature: 11.5 }, 'warning').status,
    ).toBe('critical');

    // Hysteresis keeps critical status at 10.8 (> 11.0 - 0.4 = 10.6)
    expect(
      evaluateEquipmentTelemetry(chiller, { isOnline: true, temperature: 10.8 }, 'critical').status,
    ).toBe('critical');

    // Drops back below hysteresis band to warning
    expect(
      evaluateEquipmentTelemetry(chiller, { isOnline: true, temperature: 10.5 }, 'critical').status,
    ).toBe('warning');

    // Drops below warning hysteresis band (9.0 - 0.4 = 8.6) back to normal
    expect(
      evaluateEquipmentTelemetry(chiller, { isOnline: true, temperature: 8.5 }, 'warning').status,
    ).toBe('normal');
  });

  it('evaluates water tank level thresholds with hysteresis', () => {
    const tank = getMeta('tank-01');

    expect(
      evaluateEquipmentTelemetry(tank, { isOnline: true, levelPct: 75 }, 'normal').status,
    ).toBe('normal');

    expect(
      evaluateEquipmentTelemetry(tank, { isOnline: true, levelPct: 38 }, 'normal').status,
    ).toBe('warning');

    expect(
      evaluateEquipmentTelemetry(tank, { isOnline: true, levelPct: 18 }, 'warning').status,
    ).toBe('critical');

    // Hysteresis holds critical at 21% (< 20 + 2 = 22)
    expect(
      evaluateEquipmentTelemetry(tank, { isOnline: true, levelPct: 21 }, 'critical').status,
    ).toBe('critical');

    // Exits critical to warning at 23%
    expect(
      evaluateEquipmentTelemetry(tank, { isOnline: true, levelPct: 23 }, 'critical').status,
    ).toBe('warning');

    // Exits warning to normal at 43% (> 40 + 2 = 42)
    expect(
      evaluateEquipmentTelemetry(tank, { isOnline: true, levelPct: 43 }, 'warning').status,
    ).toBe('normal');
  });

  it('evaluates electrical current and power demand percentages', () => {
    const sdp = getMeta('sdp-01');
    const mdp = getMeta('mdp-01');

    expect(
      evaluateEquipmentTelemetry(sdp, { isOnline: true, currentPct: 82 }, 'normal').status,
    ).toBe('warning');
    expect(
      evaluateEquipmentTelemetry(sdp, { isOnline: true, currentPct: 97 }, 'warning').status,
    ).toBe('critical');

    expect(
      evaluateEquipmentTelemetry(mdp, { isOnline: true, demandPct: 88, currentPct: 72 }, 'normal')
        .status,
    ).toBe('warning');
    expect(
      evaluateEquipmentTelemetry(mdp, { isOnline: true, demandPct: 103, currentPct: 72 }, 'warning')
        .status,
    ).toBe('critical');
  });

  it('treats standby generator and night-time Solar PV (0 kW) as normal', () => {
    const gen = getMeta('gen-01');
    const pv = getMeta('pv-01');

    const genRes = evaluateEquipmentTelemetry(gen, { isOnline: true, power: 0, fuelPct: 82 });
    expect(genRes.status).toBe('normal');
    expect(genRes.conditions).toHaveLength(0);

    const nightTime = new Date(2026, 11, 22, 23, 0, 0).getTime();
    const pvSample = buildEquipmentSample(pv, 'none', nightTime, undefined, 'normal', () => 0.5);
    expect(pvSample.sample.raw.power).toBe(0);
    expect(pvSample.sample.status).toBe('normal');
    expect(pvSample.conditions).toHaveLength(0);
  });

  it('keeps running pump telemetry within nominal simulation bounds', () => {
    const pump = getMeta('pump-01');
    const result = buildEquipmentSample(pump, 'none', Date.now(), undefined, 'normal', () => 0.5);

    expect(result.sample.raw.flowRateLpm).toBeGreaterThanOrEqual(400);
    expect(result.sample.raw.flowRateLpm).toBeLessThanOrEqual(500);
    expect(result.sample.raw.pressure).toBeGreaterThanOrEqual(3);
    expect(result.sample.raw.pressure).toBeLessThanOrEqual(5);
    expect(result.sample.raw.frequencyHz).toBeGreaterThanOrEqual(35);
    expect(result.sample.raw.frequencyHz).toBeLessThanOrEqual(50);
    expect(result.sample.status).toBe('normal');
  });
});

describe('6 mandatory fault scenarios & alarm reconciliation', () => {
  const cases: readonly { id: string; scenario: FaultScenario; expectedStatus: string }[] = [
    { id: 'mdp-01', scenario: 'high-energy-consumption', expectedStatus: 'critical' },
    { id: 'chiller-01', scenario: 'chiller-high-temperature', expectedStatus: 'critical' },
    { id: 'pump-01', scenario: 'water-pump-failure', expectedStatus: 'critical' },
    { id: 'tank-01', scenario: 'low-water-tank-level', expectedStatus: 'critical' },
    { id: 'sdp-01', scenario: 'abnormal-electrical-current', expectedStatus: 'critical' },
    { id: 'hvac-01', scenario: 'equipment-offline', expectedStatus: 'offline' },
  ];

  for (const item of cases) {
    it(`scenario ${item.scenario} on ${item.id} updates telemetry, status, and raises alarm`, () => {
      const meta = getMeta(item.id);
      const { sample, conditions } = buildEquipmentSample(
        meta,
        item.scenario,
        1000,
        undefined,
        'normal',
        () => 0.5,
      );

      expect(sample.status).toBe(item.expectedStatus);
      expect(conditions.length).toBeGreaterThan(0);
    });
  }

  it('deduplicates active alarms for the same cause and clears them on recovery', () => {
    const chiller = getMeta('chiller-01');
    let seq = 1;
    const makeId = (eq: string, cause: string) => `${eq}-${cause}-${seq++}`;

    const fault = buildEquipmentSample(chiller, 'chiller-high-temperature', 1000, undefined, 'normal', () => 0.5);
    let alarms: readonly AlarmEntry[] = reconcileEquipmentAlarms(
      [],
      chiller,
      fault.conditions,
      1000,
      makeId,
    );
    expect(alarms).toHaveLength(1);
    expect(alarms[0]?.clearedAt).toBeNull();

    // Subsequent tick with same cause must NOT create a duplicate alarm
    alarms = reconcileEquipmentAlarms(alarms, chiller, fault.conditions, 4000, makeId);
    expect(alarms).toHaveLength(1);

    // Recovery clears alarm with clearedAt timestamp (moved to history)
    const recovered = buildEquipmentSample(chiller, 'none', 7000, undefined, 'normal', () => 0.5);
    alarms = reconcileEquipmentAlarms(alarms, chiller, recovered.conditions, 7000, makeId);
    expect(alarms).toHaveLength(1);
    expect(alarms[0]?.clearedAt).toBe(7000);
  });

  it('produces canonical telemetry record format { id, deviceName, telemetry }', () => {
    const chiller = getMeta('chiller-01');
    const { sample } = buildEquipmentSample(chiller, 'none', 1000, undefined, 'normal', () => 0.5);
    const record = toTelemetryRecord({
      meta: chiller,
      status: sample.status,
      activeScenario: 'none',
      latest: sample,
      history: [sample],
    });

    expect(record.id).toBe('chiller-01');
    expect(record.deviceName).toBe('Chiller 01');
    expect(record.telemetry.status).toBe('normal');
    expect(typeof record.telemetry.power).toBe('number');
    expect(typeof record.telemetry.temperature).toBe('number');
    expect(typeof record.telemetry.pressure).toBe('number');
  });
});
