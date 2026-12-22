import type { FaultScenarioDefinition } from '../types/bms';

/**
 * ASUMSI SIMULASI (bukan standar teknik / bukan rekomendasi keselamatan nyata).
 * Seluruh rentang operasi, rating, ambang batas status, dan hysteresis disimpan
 * di satu file ini agar konsisten di simulationEngine, evaluator, dan unit test.
 */
export const SIMULATION_THRESHOLDS = {
  // Rating referensi untuk perhitungan persentase beban & arus
  ratings: {
    mdpDemandLimitKw: 450,
    powerMeterDemandLimitKw: 460,
    mdpCurrentRatingA: 650,
    sdpCurrentRatingA: 260,
    waterTankCapacityM3: 120,
    pumpNominalFlowLpm: { min: 400, max: 500 },
    pumpNominalPressureBar: { min: 3.0, max: 5.0 },
    pumpNominalFreqHz: { min: 35, max: 50 },
  },

  // Chiller outlet water temperature (°C)
  chillerTemp: {
    normalMin: 6.0,
    normalMax: 8.0,
    warningHigh: 9.0,
    criticalHigh: 11.0,
    hysteresis: 0.4,
  },

  // Water Storage Tank level (%)
  waterTankLevel: {
    normalMin: 60,
    normalMax: 95,
    warningLow: 40,
    criticalLow: 20,
    hysteresis: 2.0,
  },

  // Arus listrik (% dari rating)
  electricalCurrentPct: {
    warningHigh: 80,
    criticalHigh: 95,
    hysteresis: 3.0,
  },

  // Konsumsi daya (% dari batas demand)
  powerDemandPct: {
    warningHigh: 85,
    criticalHigh: 100,
    hysteresis: 3.0,
  },

  // Pompa saat berjalan
  pump: {
    flowWarningLow: 320,
    flowCriticalLow: 150,
    flowHysteresis: 15,
    pressureWarningLow: 2.4,
    pressureCriticalLow: 1.2,
    pressureHysteresis: 0.2,
    freqWarningLow: 30,
    freqCriticalLow: 10,
    freqHysteresis: 2,
  },

  // Cooling tower basin temperature (°C)
  coolingTowerTemp: {
    normalMin: 25,
    normalMax: 30,
    warningHigh: 33,
    criticalHigh: 38,
    hysteresis: 0.8,
  },

  // HVAC average room temperature (°C)
  hvacTemp: {
    normalMin: 21,
    normalMax: 24,
    warningHigh: 25.5,
    criticalHigh: 28,
    hysteresis: 0.5,
  },

  // Generator fuel level (%) — standby 0 kW tetap NORMAL
  generatorFuel: {
    normalMin: 50,
    normalMax: 100,
    warningLow: 30,
    criticalLow: 15,
    hysteresis: 3,
  },

  // Power Meter THD (%)
  powerMeterThd: {
    warningHigh: 5.0,
    criticalHigh: 8.0,
    hysteresis: 0.4,
  },
} as const;

export const FAULT_SCENARIOS: readonly FaultScenarioDefinition[] = [
  {
    id: 'high-energy-consumption',
    label: 'High Energy Consumption',
    description: 'Menaikkan demand daya melewati 100% batas demand.',
    defaultEquipmentId: 'mdp-01',
    allowedTypes: ['mdp', 'power-meter'],
  },
  {
    id: 'chiller-high-temperature',
    label: 'Chiller High Temperature',
    description: 'Menaikkan suhu air keluar Chiller di atas 11 °C.',
    defaultEquipmentId: 'chiller-01',
    allowedTypes: ['chiller'],
  },
  {
    id: 'water-pump-failure',
    label: 'Water Pump Failure',
    description: 'Menurunkan flow, tekanan, dan frekuensi pompa mendekati 0.',
    defaultEquipmentId: 'pump-01',
    allowedTypes: ['pump'],
  },
  {
    id: 'low-water-tank-level',
    label: 'Low Water Tank Level',
    description: 'Menurunkan level air tangki di bawah 20%.',
    defaultEquipmentId: 'tank-01',
    allowedTypes: ['water-tank'],
  },
  {
    id: 'abnormal-electrical-current',
    label: 'Abnormal Electrical Current',
    description: 'Menaikkan arus listrik melewati 95% dari rating.',
    defaultEquipmentId: 'sdp-01',
    allowedTypes: ['mdp', 'sdp'],
  },
  {
    id: 'equipment-offline',
    label: 'Equipment Offline',
    description: 'Memutus status komunikasi / daya peralatan (offline).',
    defaultEquipmentId: 'hvac-01',
    allowedTypes: [
      'mdp',
      'sdp',
      'power-meter',
      'generator',
      'solar-pv',
      'chiller',
      'pump',
      'water-tank',
      'cooling-tower',
      'hvac',
    ],
  },
];
