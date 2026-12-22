import { createContext, useContext } from 'react'
import { createStore, useStore } from 'zustand'
import type { Equipment, Status } from '../../hotel-data'

export const STATUS_STYLES: Record<Status, { label: string; color: string; fg: string; bg: string }> = {
  normal: { label: 'Normal', color: '#31cd94', fg: '#08654e', bg: '#e1f6ee' },
  warning: { label: 'Warning', color: '#ffba50', fg: '#8b5108', bg: '#fff1d9' },
  critical: { label: 'Critical', color: '#ff6574', fg: '#a32134', bg: '#ffeaed' },
  offline: { label: 'Offline', color: '#a5b2c5', fg: '#435768', bg: '#eaf0f3' },
}

interface EquipmentState {
  status: Status
  telemetry: Equipment['telemetry']
  alarmMessage?: string
}

function snapshot(equipment: Equipment[]) {
  return Object.fromEntries(equipment.map(({ id, status, telemetry, alarmMessage }) => [id, { status, telemetry, alarmMessage }]))
}

export function createEquipmentStore(equipment: Equipment[]) {
  return createStore<{
    byId: Record<string, EquipmentState | undefined>
    sync: (equipment: Equipment[]) => void
    fault: (id: string, status: Status) => void
    sample: (equipment: Equipment[], tick: number) => void
  }>()(set => ({
    byId: snapshot(equipment),
    sync: equipment => set({ byId: snapshot(equipment) }),
    fault: (id, status) => set(({ byId }) => {
      const previous = byId[id]
      if (!previous || previous.status === status) return { byId }
      return { byId: { ...byId, [id]: { ...previous, status, alarmMessage: status === 'critical' ? 'Gangguan manual diaktifkan.' : undefined } } }
    }),
    sample: (equipment, tick) => set(({ byId }) => {
      const next = { ...byId }
      equipment.forEach(({ id, telemetry }, equipmentIndex) => {
        const previous = byId[id]
        if (!previous || previous.status === 'offline') return
        const values = telemetry.map((metric, i) => {
          const value = Number(metric.value)
          if (!metric.unit || metric.value.trim() === '' || !Number.isFinite(value)) return metric
          const decimal = metric.value.split('.')[1]?.length ?? 0
          const step = 10 ** -decimal
          const shift = ((tick + i + equipmentIndex) % 5) - 2
          const sample = metric.unit === '%' ? Math.max(0, Math.min(100, value + shift * step)) : Math.max(0, value + shift * step)
          return { ...metric, value: sample.toFixed(decimal) }
        })
        if (values.some((metric, i) => metric.value !== previous.telemetry[i]?.value)) {
          next[id] = { ...previous, telemetry: values }
        }
      })
      return { byId: next }
    }),
  }))
}

export type EquipmentStore = ReturnType<typeof createEquipmentStore>
export const EquipmentStoreContext = createContext<EquipmentStore | null>(null)

export function useEquipmentStore() {
  const store = useContext(EquipmentStoreContext)
  if (!store) throw new Error('EquipmentStoreContext is required')
  return store
}

export function useEquipmentState(id: string) {
  return useStore(useEquipmentStore(), state => state.byId[id])
}
