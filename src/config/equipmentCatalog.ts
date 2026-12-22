import type { EquipmentMeta, SimulationSpeed } from '../types/bms';

export const PUMP_01_ID = 'pump-01';
export const PUMP_02_ID = 'pump-02';

export const EQUIPMENT_CATALOG: readonly EquipmentMeta[] = [
  // Electrical System (/energy)
  {
    id: 'mdp-01',
    name: 'MDP',
    type: 'mdp',
    group: 'electrical',
    location: 'Basement Electrical Room',
    floorLabel: 'B1',
    position3D: [-3.3, -2.5, -1.6],
  },
  {
    id: 'sdp-01',
    name: 'SDP',
    type: 'sdp',
    group: 'electrical',
    location: 'Basement Electrical Room',
    floorLabel: 'B1',
    position3D: [-1.5, -2.5, -1.8],
  },
  {
    id: 'pm-01',
    name: 'Power Meter',
    type: 'power-meter',
    group: 'electrical',
    location: 'Main Lobby Utility Closet',
    floorLabel: 'GF',
    position3D: [3.2, 0.9, -1.8],
  },
  {
    id: 'gen-01',
    name: 'Generator Set',
    type: 'generator',
    group: 'electrical',
    location: 'Basement Genset Bay',
    floorLabel: 'B1',
    position3D: [2.8, -2.4, -1.4],
  },
  {
    id: 'pv-01',
    name: 'Solar PV',
    type: 'solar-pv',
    group: 'electrical',
    location: 'Rooftop West',
    floorLabel: 'RF',
    position3D: [-1.6, 18.4, 0.2],
  },

  // Utilities System (/utilities)
  {
    id: 'chiller-01',
    name: 'Chiller 01',
    type: 'chiller',
    group: 'utilities',
    location: 'Basement Mechanical Room',
    floorLabel: 'B1',
    position3D: [2.0, -2.35, 1.5],
  },
  {
    id: PUMP_01_ID,
    name: 'Pump 01',
    type: 'pump',
    group: 'utilities',
    location: 'Basement Mechanical Room',
    floorLabel: 'B1',
    position3D: [-2.4, -2.6, 1.5],
  },
  {
    id: PUMP_02_ID,
    name: 'Pump 02',
    type: 'pump',
    group: 'utilities',
    location: 'Basement Mechanical Room',
    floorLabel: 'B1',
    position3D: [-0.3, -2.6, 1.5],
  },
  {
    id: 'tank-01',
    name: 'Water Tank',
    type: 'water-tank',
    group: 'utilities',
    location: 'Rooftop East',
    floorLabel: 'RF',
    position3D: [2.7, 19.0, 1.2],
  },
  {
    id: 'ct-01',
    name: 'Cooling Tower',
    type: 'cooling-tower',
    group: 'utilities',
    location: 'Rooftop North',
    floorLabel: 'RF',
    position3D: [2.6, 19.1, -1.8],
  },
  {
    id: 'hvac-01',
    name: 'HVAC',
    type: 'hvac',
    group: 'utilities',
    location: 'Guestroom Floors L2–L5',
    floorLabel: 'L4',
    position3D: [0.0, 9.75, 0.8],
  },
];

export const MAX_HISTORY_POINTS = 60;
export const BASE_TICK_INTERVAL_MS = 3000;
export const SIMULATION_SPEED_OPTIONS: readonly SimulationSpeed[] = [1, 2, 4];
