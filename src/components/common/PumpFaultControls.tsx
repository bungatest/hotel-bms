import { useBmsStore } from '../../store/useBmsStore';
import type { EquipmentType, FaultScenario } from '../../types/bms';

interface PumpFaultControlsProps {
  readonly equipmentId: string;
  readonly equipmentName: string;
}

function defaultFaultForType(type: EquipmentType | undefined): FaultScenario {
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

export function PumpFaultControls({
  equipmentId,
  equipmentName,
}: PumpFaultControlsProps) {
  const equipmentType = useBmsStore(
    (state) => state.equipment[equipmentId]?.meta.type,
  );
  const activeScenario = useBmsStore(
    (state) => state.equipment[equipmentId]?.activeScenario ?? 'none',
  );
  const injectScenario = useBmsStore((state) => state.injectScenario);
  const clearScenario = useBmsStore((state) => state.clearScenario);

  const primaryFault = defaultFaultForType(equipmentType);
  const isFaulted = activeScenario !== 'none';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => injectScenario(equipmentId, 'warning')}
        disabled={activeScenario === 'warning'}
        className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Warning
      </button>
      <button
        type="button"
        onClick={() => injectScenario(equipmentId, primaryFault)}
        disabled={activeScenario === primaryFault}
        className="rounded-full border border-red-300 bg-red-600 px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Critical {equipmentName}
      </button>
      <button
        type="button"
        onClick={() => injectScenario(equipmentId, 'equipment-offline')}
        disabled={activeScenario === 'equipment-offline'}
        className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1.5 text-[12px] font-medium text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Offline
      </button>
      <button
        type="button"
        onClick={() => clearScenario(equipmentId)}
        disabled={!isFaulted}
        className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[12px] font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Clear
      </button>
    </div>
  );
}
