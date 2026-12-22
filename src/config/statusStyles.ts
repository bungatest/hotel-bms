import type { AlarmSeverity, EquipmentStatus } from '../types/bms';

export interface StatusVisualConfig {
  readonly label: string;
  readonly symbol: string;
  readonly hex: string;
  readonly badgeClass: string;
  readonly dotClass: string;
  readonly ringClass: string;
}

export const EQUIPMENT_STATUS_STYLES: Readonly<Record<EquipmentStatus, StatusVisualConfig>> = {
  normal: {
    label: 'Normal',
    symbol: '✓',
    hex: '#16a34a',
    badgeClass: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    dotClass: 'bg-emerald-500',
    ringClass: 'ring-emerald-400/50',
  },
  warning: {
    label: 'Warning',
    symbol: '▲',
    hex: '#eab308',
    badgeClass: 'border-amber-300 bg-amber-50 text-amber-800',
    dotClass: 'bg-amber-500',
    ringClass: 'ring-amber-400/60',
  },
  critical: {
    label: 'Critical',
    symbol: '✕',
    hex: '#dc2626',
    badgeClass: 'border-red-300 bg-red-50 text-red-800',
    dotClass: 'bg-red-600',
    ringClass: 'ring-red-400/60',
  },
  offline: {
    label: 'Offline',
    symbol: '○',
    hex: '#64748b',
    badgeClass: 'border-slate-300 bg-slate-100 text-slate-700',
    dotClass: 'bg-slate-400',
    ringClass: 'ring-slate-300',
  },
};

export const ALARM_SEVERITY_STYLES: Readonly<Record<AlarmSeverity, string>> = {
  critical: 'border-red-300 bg-red-50 text-red-800',
  major: 'border-orange-300 bg-orange-50 text-orange-800',
  minor: 'border-yellow-300 bg-yellow-50 text-yellow-800',
  warning: 'border-amber-300 bg-amber-50 text-amber-800',
};
