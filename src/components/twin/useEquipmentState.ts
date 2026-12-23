import { useBmsStore } from '../../store/useBmsStore';
import type { EquipmentState } from '../../types/bms';

export function useEquipmentState(id: string): EquipmentState | undefined {
  return useBmsStore((state) => state.equipment[id]);
}
