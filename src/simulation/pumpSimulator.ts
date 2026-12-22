import { BASE_TICK_INTERVAL_MS } from '../config/equipmentCatalog';
import type { FaultMode, PumpTelemetry } from '../types/bms';

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function jitter(range: number): number {
  return (Math.random() * 2 - 1) * range;
}

export function generatePumpSample(
  faultMode: FaultMode,
  timestamp: number = Date.now(),
): PumpTelemetry {
  if (faultMode === 'failure') {
    return {
      timestamp,
      flowRateLpm: roundTo(Math.max(0, 2 + jitter(2)), 1),
      pressureBar: roundTo(Math.max(0, 0.2 + jitter(0.1)), 2),
      frequencyHz: 0,
      powerKw: 0,
      status: 'critical',
    };
  }

  const flowRateLpm = roundTo(328 + jitter(16), 1);
  const pressureBar = roundTo(4.1 + jitter(0.22), 2);
  const frequencyHz = roundTo(50 + jitter(0.6), 2);
  const powerKw = roundTo(11.8 + jitter(0.65), 2);

  return {
    timestamp,
    flowRateLpm,
    pressureBar,
    frequencyHz,
    powerKw,
    status: 'normal',
  };
}

export function createInitialPumpHistory(
  count: number = 12,
  now: number = Date.now(),
): readonly PumpTelemetry[] {
  const samples: PumpTelemetry[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const offset = i * BASE_TICK_INTERVAL_MS;
    const wave = Math.sin(i * 0.7);
    samples.push({
      timestamp: now - offset,
      flowRateLpm: roundTo(328 + wave * 9, 1),
      pressureBar: roundTo(4.1 + wave * 0.14, 2),
      frequencyHz: roundTo(50 + wave * 0.25, 2),
      powerKw: roundTo(11.8 + wave * 0.35, 2),
      status: 'normal',
    });
  }
  return samples;
}
