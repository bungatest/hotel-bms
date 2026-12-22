import { useBmsStore } from '../../store/useBmsStore';

interface PumpFaultControlsProps {
  readonly equipmentId: string;
  readonly equipmentName: string;
}

export function PumpFaultControls({
  equipmentId,
  equipmentName,
}: PumpFaultControlsProps) {
  const faultMode = useBmsStore(
    (state) => state.equipment[equipmentId]?.faultMode ?? 'none',
  );
  const injectFault = useBmsStore((state) => state.injectFault);
  const resetFault = useBmsStore((state) => state.resetFault);

  const isFaulted = faultMode !== 'none';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => injectFault(equipmentId, 'failure')}
        disabled={isFaulted}
        className="rounded-lg border border-red-500/40 bg-red-600/90 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Inject {equipmentName} Failure
      </button>
      <button
        type="button"
        onClick={() => resetFault(equipmentId)}
        disabled={!isFaulted}
        className="rounded-lg border border-emerald-500/40 bg-emerald-600/90 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Reset {equipmentName}
      </button>
    </div>
  );
}
