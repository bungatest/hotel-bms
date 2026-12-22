import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_HISTORY_POINTS, PUMP_01_ID } from '../../config/equipmentCatalog';
import { useBmsStore } from '../../store/useBmsStore';

describe('useBmsStore lifecycle, ring buffer & scenario consistency', () => {
  beforeEach(() => {
    useBmsStore.getState().resetSimulation();
  });

  it('caps equipment history at MAX_HISTORY_POINTS (ring buffer)', () => {
    const store = useBmsStore.getState();
    const initial = store.equipment[PUMP_01_ID];
    expect(initial).toBeDefined();
    if (!initial) return;

    for (let i = 0; i < MAX_HISTORY_POINTS + 15; i += 1) {
      store.applyTelemetryTick(
        PUMP_01_ID,
        { ...initial.latest, timestamp: initial.latest.timestamp + (i + 1) * 3000 },
        [],
        initial.latest.timestamp + (i + 1) * 3000,
      );
    }

    const updated = useBmsStore.getState().equipment[PUMP_01_ID];
    expect(updated?.history.length).toBe(MAX_HISTORY_POINTS);
  });

  it('handles injectScenario -> acknowledgeAlarm -> clearScenario -> resetSimulation', () => {
    useBmsStore.getState().injectScenario(PUMP_01_ID, 'water-pump-failure');

    let state = useBmsStore.getState();
    expect(state.equipment[PUMP_01_ID]?.status).toBe('critical');
    expect(state.alarms.length).toBe(1);
    const alarmId = state.alarms[0]?.id;
    expect(alarmId).toBeDefined();
    expect(state.alarms[0]?.severity).toBe('critical');
    expect(state.alarms[0]?.acknowledged).toBe(false);
    expect(state.alarms[0]?.clearedAt).toBeNull();

    if (alarmId) {
      state.acknowledgeAlarm(alarmId);
    }
    state = useBmsStore.getState();
    expect(state.alarms[0]?.acknowledged).toBe(true);

    state.clearScenario(PUMP_01_ID);
    state = useBmsStore.getState();
    expect(state.equipment[PUMP_01_ID]?.status).toBe('normal');
    expect(state.alarms[0]?.clearedAt).not.toBeNull();

    state.resetSimulation();
    state = useBmsStore.getState();
    expect(state.alarms.length).toBe(0);
    expect(state.equipment[PUMP_01_ID]?.status).toBe('normal');
  });

  it('supports pause/resume and speed control without blocking manual fault injection', () => {
    useBmsStore.getState().setIsRunning(false);
    useBmsStore.getState().setSpeedMultiplier(4);

    let state = useBmsStore.getState();
    expect(state.isRunning).toBe(false);
    expect(state.speedMultiplier).toBe(4);

    state.injectScenario('chiller-01', 'chiller-high-temperature');
    state = useBmsStore.getState();
    expect(state.equipment['chiller-01']?.status).toBe('critical');
    expect(state.alarms.some((a) => a.equipmentId === 'chiller-01' && a.clearedAt === null)).toBe(true);
  });
});
