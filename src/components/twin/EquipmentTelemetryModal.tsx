import { memo, useId } from 'react';
import { Link } from 'react-router-dom';
import { SIMULATION_THRESHOLDS } from '../../config/simulationThresholds';
import { EQUIPMENT_STATUS_STYLES } from '../../config/statusStyles';
import { useBmsStore } from '../../store/useBmsStore';
import type { EquipmentState, EquipmentType, FaultScenario } from '../../types/bms';

const CIRCUMFERENCE = 2 * Math.PI * 36;

export function useEquipmentState(id: string): EquipmentState | undefined {
  return useBmsStore((state) => state.equipment[id]);
}

function defaultFaultForType(type: EquipmentType): FaultScenario {
  switch (type) {
    case 'chiller':
      return 'chiller-high-temperature';
    case 'pump':
      return 'water-pump-failure';
    case 'water-tank':
      return 'low-water-tank-level';
    case 'mdp':
    case 'power-meter':
      return 'high-energy-consumption';
    case 'sdp':
      return 'abnormal-electrical-current';
    default:
      return 'equipment-offline';
  }
}

function resolveGaugeMetric(equipment: EquipmentState): {
  value: number | null;
  label: string;
} {
  if (equipment.status === 'offline') {
    const pct = equipment.latest.metrics.find((m) => m.unit.trim() === '%');
    return { value: null, label: pct?.label ?? 'Status' };
  }

  const pctMetric = equipment.latest.metrics.find((m) => m.unit.trim() === '%');
  if (pctMetric && Number.isFinite(pctMetric.value)) {
    return {
      value: Math.round(Math.max(0, Math.min(100, pctMetric.value))),
      label: pctMetric.label,
    };
  }

  const { type } = equipment.meta;
  const raw = equipment.latest.raw;
  if (type === 'pump') {
    const freqPct = ((raw.frequencyHz ?? 0) / 50) * 100;
    return {
      value: Math.round(Math.max(0, Math.min(100, freqPct))),
      label: 'Beban Pompa',
    };
  }
  if (type === 'chiller') {
    const loadPct = ((raw.power ?? 0) / 140) * 100;
    return {
      value: Math.round(Math.max(0, Math.min(100, loadPct))),
      label: 'Beban Chiller',
    };
  }
  if (type === 'solar-pv') {
    const pvPct = ((raw.power ?? 0) / 86) * 100;
    return {
      value: Math.round(Math.max(0, Math.min(100, pvPct))),
      label: 'Output PV',
    };
  }
  if (type === 'hvac') {
    const tempPct = (((raw.temperature ?? 22) - 16) / 16) * 100;
    return {
      value: Math.round(Math.max(0, Math.min(100, tempPct))),
      label: 'Suhu Ruang',
    };
  }

  const limit = SIMULATION_THRESHOLDS.ratings.mdpDemandLimitKw;
  const fallbackPct = ((raw.power ?? 0) / limit) * 100;
  return {
    value: Math.round(Math.max(0, Math.min(100, fallbackPct))),
    label: 'Beban Unit',
  };
}

function RadialGauge({
  value,
  label,
  color,
}: {
  value: number | null;
  label: string;
  color: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1.5 text-center">
      <div
        className="relative grid h-[88px] w-[88px] place-items-center"
        role="img"
        aria-label={`${label}: ${value === null ? 'tidak tersedia' : `${value}%`}`}
      >
        <svg viewBox="0 0 90 90" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle
            cx="45"
            cy="45"
            r="41"
            fill="none"
            stroke="#334155"
            strokeWidth="0.7"
            strokeDasharray="1 3"
          />
          <circle
            cx="45"
            cy="45"
            r="36"
            fill="none"
            stroke={color}
            strokeOpacity="0.22"
            strokeWidth="4.8"
          />
          {value !== null && (
            <circle
              cx="45"
              cy="45"
              r="36"
              fill="none"
              stroke={color}
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeDasharray={`${(CIRCUMFERENCE * value) / 100} ${CIRCUMFERENCE}`}
              transform="rotate(-90 45 45)"
            />
          )}
        </svg>
        <span
          aria-hidden="true"
          className="font-mono text-[17px] font-semibold"
          style={{ color }}
        >
          {value === null ? '—' : `${value}%`}
        </span>
      </div>
      <span className="max-w-[96px] break-words text-[11px] font-semibold leading-tight text-[#cbd5e1]">
        {label}
      </span>
    </div>
  );
}

interface EquipmentTelemetryModalProps {
  readonly equipmentId: string;
  readonly onClose: () => void;
}

export const EquipmentTelemetryModal = memo(function EquipmentTelemetryModal({
  equipmentId,
  onClose,
}: EquipmentTelemetryModalProps) {
  // Atomic selector: only this modal re-renders on telemetry updates for this equipment.
  const equipment = useEquipmentState(equipmentId);
  const injectScenario = useBmsStore((state) => state.injectScenario);
  const clearScenario = useBmsStore((state) => state.clearScenario);
  const headingId = useId();

  if (!equipment) {
    return null;
  }

  const { meta, latest, status, activeScenario } = equipment;
  const visual = EQUIPMENT_STATUS_STYLES[status];
  const gauge = resolveGaugeMetric(equipment);
  const targetRoute =
    meta.group === 'electrical'
      ? `/energy?equipment=${meta.id}`
      : `/utilities?equipment=${meta.id}`;
  const primaryFault = defaultFaultForType(meta.type);

  return (
    <section
      aria-labelledby={headingId}
      data-telemetry-panel
      className="w-full overflow-hidden rounded-2xl border bg-[rgba(10,15,25,0.92)] text-[#f1f5fc] shadow-[0_16px_38px_rgba(11,21,41,0.45)] backdrop-blur-xl"
      style={{
        borderColor: `${visual.hex}7a`,
        boxShadow: `0 16px 38px rgba(11,21,41,0.45), 0 0 0 1px ${visual.hex}22`,
      }}
    >
      {/* Header */}
      <div className="border-b border-[#344154] px-3.5 pb-2.5 pt-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#cbd5e1]">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: visual.hex,
                boxShadow: `0 0 8px ${visual.hex}`,
              }}
            />
            TELEMETRI
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup telemetri"
            className="-mr-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#dce5f1] transition hover:bg-[#263448]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-1 flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
          <h3
            id={headingId}
            className="break-words text-[16px] font-extrabold uppercase leading-tight tracking-[-0.03em] text-white"
          >
            {meta.name}
          </h3>
          <span
            data-equipment-status={status}
            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none"
            style={{
              color: visual.hex,
              borderColor: `${visual.hex}70`,
              backgroundColor: `${visual.hex}20`,
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {visual.label}
          </span>
        </div>

        <p className="mt-1 text-[11px] text-[#bccbde]">
          <span className="font-mono font-semibold text-[#e2e8f0]">
            {meta.floorLabel}
          </span>{' '}
          <span aria-hidden="true">/</span> {meta.location}
        </p>
      </div>

      {/* Body: Left metrics list + Right radial gauge */}
      <div className="grid grid-cols-[minmax(0,1fr)_96px] items-center gap-2.5 px-3.5 py-3">
        <dl className="min-w-0 divide-y divide-[#334155]">
          {latest.metrics.map((metric) => (
            <div
              key={metric.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 py-1.5 text-[12px]"
            >
              <dt className="truncate text-[#bccbde]">{metric.label}</dt>
              <dd className="whitespace-nowrap font-mono font-semibold text-white">
                {status === 'offline'
                  ? '—'
                  : metric.value.toFixed(metric.decimals ?? 1)}
                {status !== 'offline' && metric.unit ? (
                  <span className="ml-1 font-sans text-[11px] font-normal text-[#94a3b8]">
                    {metric.unit}
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>

        <RadialGauge value={gauge.value} label={gauge.label} color={visual.hex} />
      </div>

      {/* Simulation controls & deep link */}
      <div className="space-y-2 border-t border-[#344154] bg-[#141e2d] px-3.5 py-2.5">
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => injectScenario(meta.id, 'warning')}
            disabled={activeScenario === 'warning'}
            className="rounded-md border border-amber-500/40 bg-amber-500/15 px-1 py-1 text-[10px] font-semibold text-amber-300 transition hover:bg-amber-500/25 disabled:opacity-40"
          >
            Warn
          </button>
          <button
            type="button"
            onClick={() => injectScenario(meta.id, primaryFault)}
            disabled={activeScenario === primaryFault}
            className="rounded-md border border-red-500/45 bg-red-500/20 px-1 py-1 text-[10px] font-semibold text-red-300 transition hover:bg-red-500/30 disabled:opacity-40"
          >
            Fault
          </button>
          <button
            type="button"
            onClick={() => injectScenario(meta.id, 'equipment-offline')}
            disabled={activeScenario === 'equipment-offline'}
            className="rounded-md border border-slate-500/45 bg-slate-500/20 px-1 py-1 text-[10px] font-semibold text-slate-300 transition hover:bg-slate-500/30 disabled:opacity-40"
          >
            Off
          </button>
          <button
            type="button"
            onClick={() => clearScenario(meta.id)}
            disabled={activeScenario === 'none'}
            className="rounded-md border border-emerald-500/45 bg-emerald-500/15 px-1 py-1 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-40"
          >
            Clear
          </button>
        </div>

        <Link
          to={targetRoute}
          className="flex w-full items-center justify-center rounded-lg bg-[#F26A0F] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#d95d0a]"
        >
          Buka Monitoring ↗
        </Link>
      </div>
    </section>
  );
});
