import {
  ALARM_SEVERITY_STYLES,
  EQUIPMENT_STATUS_STYLES,
} from '../../config/statusStyles';
import type { AlarmSeverity, EquipmentStatus } from '../../types/bms';

interface StatusBadgeProps {
  readonly status: EquipmentStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = EQUIPMENT_STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${style.badgeClass}`}
    >
      <span aria-hidden="true">{style.symbol}</span>
      <span>{style.label}</span>
    </span>
  );
}

interface SeverityBadgeProps {
  readonly severity: AlarmSeverity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-medium capitalize ${ALARM_SEVERITY_STYLES[severity]}`}
    >
      <span aria-hidden="true">{severity === 'critical' ? '✕' : '▲'}</span>
      <span>{severity}</span>
    </span>
  );
}
