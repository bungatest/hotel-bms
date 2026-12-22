import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { SIMULATION_SPEED_OPTIONS } from '../config/equipmentCatalog';
import { startSimulationEngine } from '../simulation/simulationEngine';
import { useBmsStore } from '../store/useBmsStore';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/energy', label: 'Energy', end: false },
  { to: '/utilities', label: 'Utilities', end: false },
  { to: '/history', label: 'History', end: false },
  { to: '/alarms', label: 'Alarms', end: false },
  { to: '/twin', label: '3D Twin', end: false },
] as const;

export function AppLayout() {
  const isRunning = useBmsStore((state) => state.isRunning);
  const speedMultiplier = useBmsStore((state) => state.speedMultiplier);
  const toggleRunning = useBmsStore((state) => state.toggleRunning);
  const setSpeedMultiplier = useBmsStore((state) => state.setSpeedMultiplier);
  const resetSimulation = useBmsStore((state) => state.resetSimulation);
  const activeAlarmCount = useBmsStore(
    (state) => state.alarms.filter((alarm) => alarm.clearedAt === null).length,
  );

  useEffect(() => {
    const stopEngine = startSimulationEngine();
    return stopEngine;
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-base font-semibold tracking-tight text-white">
              Hotel Energy &amp; Utilities BMS
            </h1>
            <p className="text-xs text-slate-400">
              IoT SCADA &amp; 3D Digital Twin (Frontend Simulation)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleRunning}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isRunning
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                  : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
              }`}
            >
              {isRunning ? 'Pause Sim' : 'Start Sim'}
            </button>

            <div
              className="inline-flex overflow-hidden rounded-lg border border-slate-700 bg-slate-950"
              role="group"
              aria-label="Simulation speed"
            >
              {SIMULATION_SPEED_OPTIONS.map((speed) => {
                const selected = speedMultiplier === speed;
                return (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => setSpeedMultiplier(speed)}
                    className={`px-2.5 py-1.5 text-xs font-medium transition ${
                      selected
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {speed}x
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetSimulation}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
            >
              Reset Sim
            </button>
          </div>
        </div>

        <nav className="border-t border-slate-800/80 bg-slate-950/60">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-sky-500/20 text-sky-300 ring-1 ring-inset ring-sky-500/40'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`
                }
              >
                {item.label}
                {item.to === '/alarms' && activeAlarmCount > 0 && (
                  <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {activeAlarmCount}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
