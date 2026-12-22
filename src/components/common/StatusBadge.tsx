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
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badgeClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dotClass}`} />
      {style.label}
    </span>
  );
}

interface SeverityBadgeProps {
  readonly severity: AlarmSeverity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide ${ALARM_SEVERITY_STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}
