import { Link } from 'react-router-dom';
import { useBmsStore } from '../../store/useBmsStore';
import { PumpFaultControls } from '../common/PumpFaultControls';
import { StatusBadge } from '../common/StatusBadge';

interface EquipmentPopupProps {
  readonly equipmentId: string;
  readonly onClose: () => void;
}

export function EquipmentPopup({ equipmentId, onClose }: EquipmentPopupProps) {
  const equipment = useBmsStore((state) => state.equipment[equipmentId]);

  if (!equipment) {
    return null;
  }

  const { meta, latest, status } = equipment;
  const targetRoute =
    meta.group === 'electrical'
      ? `/energy?equipment=${meta.id}`
      : `/utilities?equipment=${meta.id}`;

  return (
    <div className="absolute right-3 top-14 z-30 w-72 max-w-[calc(100%-1.5rem)] rounded-2xl border border-white/90 bg-white/92 p-4 text-[#111827] shadow-xl backdrop-blur-xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-medium text-[#c2410c]">
            {meta.group === 'electrical' ? 'Electrical System' : 'Utilities System'} &middot;{' '}
            {meta.floorLabel}
          </p>
          <h4 className="text-[16px] font-medium text-[#111827]">{meta.name}</h4>
          <p className="text-[12px] text-[#475569]">{meta.location}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup equipment"
          className="rounded-full p-1 text-[#475569] transition hover:bg-slate-100 hover:text-[#111827]"
        >
          ✕
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <StatusBadge status={status} />
        <span className="text-[12px] text-[#475569]">Live telemetry</span>
      </div>

      <dl className="mt-3 divide-y divide-slate-200/80 rounded-xl bg-slate-50/90 px-3 py-1 text-[12px]">
        {latest.metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex items-center justify-between py-1.5"
          >
            <dt className="text-[#475569]">{metric.label}</dt>
            <dd className="font-mono font-medium text-[#111827]">
              {status === 'offline' ? '—' : metric.value.toFixed(metric.decimals ?? 1)}
              {status !== 'offline' && metric.unit ? (
                <span className="ml-1 font-sans font-normal text-[#475569]">
                  {metric.unit}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-3">
        <PumpFaultControls equipmentId={meta.id} equipmentName={meta.name} />
      </div>

      <Link
        to={targetRoute}
        className="mt-3 flex w-full items-center justify-center rounded-full bg-[#F26A0F] px-3 py-2 text-[12px] font-medium text-white shadow-sm transition hover:bg-[#d95d0a]"
      >
        Buka Monitoring ↗
      </Link>
    </div>
  );
}
