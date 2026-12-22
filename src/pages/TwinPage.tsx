import { ActiveAlarmsPanel } from '../components/common/ActiveAlarmsPanel';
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
    <div className="space-y-4">
      <section className="glass-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-900">3D Digital Twin</h2>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-slate-500">
            Klik equipment mana pun pada gedung untuk melihat popup telemetry dan
            membuka halaman monitoring terkait.
          </p>
        </div>

        <PumpFaultControls equipmentId={PUMP_01_ID} equipmentName={name} />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <TwinScene heightClass="h-[600px]" variant="full" />
        </div>
        <div className="space-y-4 lg:col-span-3">
          <ActiveAlarmsPanel />
          <section className="glass-card p-4 text-xs text-slate-700">
            <h3 className="mb-2 text-sm font-semibold text-slate-900">
              Status Legend
            </h3>
            <ul className="space-y-1.5">
              {STATUS_LEGEND.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span
                    className="grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: EQUIPMENT_STATUS_STYLES[item].hex }}
                  >
                    {EQUIPMENT_STATUS_STYLES[item].symbol}
                  </span>
                  <span className="font-medium">
                    {EQUIPMENT_STATUS_STYLES[item].label}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
