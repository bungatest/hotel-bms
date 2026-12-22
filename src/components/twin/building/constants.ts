export type Vec = [number, number, number];

export type FloorId = 'basement' | 'ground' | 'rooms' | 'rooftop';

export interface HotelFloorDefinition {
  readonly id: FloorId;
  readonly code: string;
  readonly name: string;
  readonly y: number;
}

export const HOTEL_FLOORS: readonly HotelFloorDefinition[] = [
  { id: 'rooftop', code: 'RF', name: 'Rooftop', y: 17.7 },
  { id: 'rooms', code: 'L4', name: 'Guestrooms', y: 8.85 },
  { id: 'ground', code: 'GF', name: 'Ground', y: 0 },
  { id: 'basement', code: 'B1', name: 'Basement', y: -3.4 },
];

export const roomLevels = [2.95, 5.9, 8.85, 11.8, 14.75] as const;
export const roofLevel = 17.7;

export const serviceLevels: readonly number[] = roomLevels.filter(
  (y) => y !== 8.85,
);

export const palette = {
  ink: '#2d3643',
  slate: '#737f8a',
  darkSlate: '#566371',
  timber: '#744e3c',
  terracotta: '#b7755f',
  cream: '#e6d7c3',
  stone: '#adb0b2',
} as const;
