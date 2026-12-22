import type { AlarmSeverity, EquipmentStatus } from '../types/bms';

export interface StatusVisualConfig {
  readonly label: string;
  readonly hex: string;
  readonly badgeClass: string;
  readonly dotClass: string;
}

export const EQUIPMENT_STATUS_STYLES: Readonly<Record<EquipmentStatus, StatusVisualConfig>> = {
  normal: {
    label: 'Normal',
    hex: '#22c55e',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    dotClass: 'bg-emerald-400',
  },
  warning: {
    label: 'Warning',
    hex: '#f59e0b',
    badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    dotClass: 'bg-amber-400',
  },
  critical: {
    label: 'Critical',
    hex: '#ef4444',
    badgeClass: 'border-red-500/40 bg-red-500/15 text-red-300',
    dotClass: 'bg-red-400',
  },
  offline: {
    label: 'Offline',
    hex: '#64748b',
    badgeClass: 'border-slate-500/40 bg-slate-500/15 text-slate-300',
    dotClass: 'bg-slate-400',
  },
};

export const ALARM_SEVERITY_STYLES: Readonly<Record<AlarmSeverity, string>> = {
  critical: 'border-red-500/40 bg-red-500/15 text-red-300',
  major: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  minor: 'border-yellow-500/40 bg-yellow-500/15 text-yellow-300',
  warning: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};
