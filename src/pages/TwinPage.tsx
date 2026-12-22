import { PumpFaultControls } from '../components/common/PumpFaultControls';
import { StatusBadge } from '../components/common/StatusBadge';
import { TwinScene } from '../components/twin/TwinScene';
import { PUMP_01_ID } from '../config/equipmentCatalog';
import { EQUIPMENT_STATUS_STYLES } from '../config/statusStyles';
import { useBmsStore } from '../store/useBmsStore';
import type { EquipmentStatus } from '../types/bms';

const STATUS_LEGEND: readonly EquipmentStatus[] = [
  'normal',
  'warning',
  'critical',
  'offline',
];

export function TwinPage() {
  const name = useBmsStore(
    (state) => state.equipment[PUMP_01_ID]?.meta.name ?? 'Pump-01',
  );
  const status = useBmsStore(
    (state) => state.equipment[PUMP_01_ID]?.status ?? 'offline',
  );

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-white">3D Digital Twin</h2>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-slate-400">
            Mesh 3D hanya berlangganan field <code>status</code> milik masing-masing
            equipment agar perubahan angka telemetry tidak memicu re-render mesh.
          </p>
        </div>

        <PumpFaultControls equipmentId={PUMP_01_ID} equipmentName={name} />
      </section>

      <TwinScene />

      <section className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/70 px-5 py-3 text-xs text-slate-300">
        <span className="font-semibold text-slate-200">Status Legend:</span>
        {STATUS_LEGEND.map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: EQUIPMENT_STATUS_STYLES[item].hex }}
            />
            {EQUIPMENT_STATUS_STYLES[item].label}
          </span>
        ))}
        <span className="ml-auto text-slate-400">
          Drag untuk orbit &middot; Scroll untuk zoom
        </span>
      </section>
    </div>
  );
}
