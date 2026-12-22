import { memo, useId } from 'react'
import { Activity, FlaskConical, X } from 'lucide-react'
import { floors, type Equipment, type Status } from '../../../hotel-data'
import { STATUS_STYLES, useEquipmentState, useEquipmentStore } from '../equipment-state'

const circumference = 2 * Math.PI * 37

function RadialGauge({ value, label, color }: { value: number | null; label: string; color: string }) {
  return <div className="flex min-w-0 flex-col items-center justify-center gap-1.5 text-center">
    <div className="relative grid size-[92px] place-items-center" role="img" aria-label={`${label}: ${value === null ? 'tidak tersedia' : `${value}%`}`}>
      <svg viewBox="0 0 90 90" className="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="45" cy="45" r="42" fill="none" stroke="#334155" strokeWidth=".65" strokeDasharray="1 3" />
        <circle cx="45" cy="45" r="37" fill="none" stroke={color} strokeOpacity=".24" strokeWidth="4.5" />
        {value !== null && <circle cx="45" cy="45" r="37" fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round"
          strokeDasharray={`${circumference * value / 100} ${circumference}`} transform="rotate(-90 45 45)" />}
      </svg>
      <span aria-hidden="true" className="font-mono text-lg font-semibold" style={{ color }}>{value === null ? '—' : `${value}%`}</span>
    </div>
    <span className="break-words text-sm font-semibold leading-tight text-[#c5d2e3]">{label}</span>
  </div>
}

export default memo(function EquipmentTelemetryModal({ equipment, simulate, onClose }: {
  equipment: Equipment; simulate: boolean; onClose: () => void
}) {
  const reading = useEquipmentState(equipment.id) ?? equipment
  const store = useEquipmentStore()
  const heading = useId()
  const theme = STATUS_STYLES[reading.status]
  const percent = reading.telemetry.find(metric => metric.unit.trim() === '%')
  const fraction = percent?.value.trim()
  const value = fraction && reading.status !== 'offline' && Number.isFinite(Number(fraction)) ? Math.round(Math.max(0, Math.min(100, Number(fraction)))) : null
  const parameters = reading.telemetry.filter(metric => metric !== percent)
  const floor = floors.find(row => row.id === equipment.area.floor)
  return <section aria-labelledby={heading} data-telemetry-panel className="overflow-hidden rounded-2xl border bg-[rgba(10,15,25,0.92)] text-[#f1f5fc] shadow-[0_16px_35px_#0b152939] backdrop-blur-xl"
    style={{ borderColor: `${theme.color}7a` }}>
    <div className="border-b border-[#344154] px-3.5 pb-3 pt-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[.10em] text-[#c5d2e3]"><Activity size={14} style={{ color: theme.color }} /> TELEMETRI</span>
        <button type="button" onClick={onClose} aria-label="Tutup telemetri" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-[#dce5f1] hover:bg-[#263448]"><X size={19} /></button>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
        <h3 id={heading} className="break-words text-lg font-extrabold uppercase leading-tight tracking-[-.035em]">{equipment.name}</h3>
        <span data-equipment-status={reading.status} className="inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-xs font-semibold uppercase leading-none"
          style={{ color: theme.color, borderColor: `${theme.color}66`, backgroundColor: `${theme.color}19` }}>
          <span className="size-1.5 rounded-full bg-current" />{theme.label}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-[#bccbde]">{floor?.code} <span aria-hidden="true">/</span> {equipment.area.room}</p>
    </div>
    <div className="grid grid-cols-[minmax(0,1fr)_96px] items-center gap-3 px-3.5 py-3.5">
      <dl className="min-w-0 divide-y divide-[#334155]">
        {parameters.length === 0 && <div className="py-2 text-sm text-[#bccbde]">Tidak ada parameter tambahan.</div>}
        {parameters.map((metric, i) => <div key={`${metric.label}-${i}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 py-2 text-sm">
          <dt className="break-words text-[#bccbde]">{metric.label}</dt>
          <dd className="font-mono font-semibold">{reading.status === 'offline' ? '—' : metric.value}{reading.status !== 'offline' && metric.unit && <span className="ml-1 font-normal text-[#bccbde]">{metric.unit}</span>}</dd>
        </div>)}
      </dl>
      <RadialGauge value={value} label={percent?.label ?? 'Level / beban'} color={theme.color} />
    </div>
    {simulate && <div className="space-y-2 border-t border-[#344154] bg-[#141e2d] px-3.5 py-3">
      <label className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-sm font-semibold text-[#e1e9f5]">
        <span className="flex min-h-7 items-center gap-1.5"><FlaskConical size={15} /> Simulasi status</span>
        <select className="min-h-11 min-w-0 max-w-full rounded-lg border border-[#627389] bg-[#1e2b3d] px-2 text-sm text-white"
          value={reading.status} onChange={event => store.getState().fault(equipment.id, event.target.value as Status)}>
          {(Object.keys(STATUS_STYLES) as Status[]).map(status => <option key={status} value={status}>{STATUS_STYLES[status].label}</option>)}
        </select>
      </label>
      <p className="text-xs font-medium text-[#bbcadc]">Data simulasi · pembaruan tiap 3 detik</p>
    </div>}
  </section>
})
