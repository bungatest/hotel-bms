import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { SIMULATION_SPEED_OPTIONS } from '../config/equipmentCatalog';
import { startSimulationEngine } from '../simulation/simulationEngine';
import { useBmsStore } from '../store/useBmsStore';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/energy', label: 'Electrical', end: false },
  { to: '/utilities', label: 'Utilities', end: false },
  { to: '/twin', label: '3D Twin', end: false },
  { to: '/history', label: 'History', end: false },
  { to: '/alarms', label: 'Alarms', end: false },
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
    <div className="min-h-screen px-3 py-3 sm:px-4 sm:py-4">
      <div className="mx-auto max-w-[1440px] space-y-3">
        <header className="glass-card sticky top-3 z-40 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Logo (20px / 500) */}
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#F26A0F] text-white shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18 12h3M16.3 7.7l2.1-2.1" strokeLinecap="round" />
                  <path d="M7 18h10a5 5 0 0 0-10 0Z" />
                </svg>
              </div>
              <span className="text-[20px] font-medium leading-none tracking-[-0.02em] text-[#111827]">
                HotelBMS
              </span>
            </div>

            {/* Center pill navigation (14px / 400) */}
            <nav
              aria-label="Primary navigation"
              className="flex flex-wrap items-center gap-1 rounded-full bg-slate-900/[0.04] p-1"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-[14px] font-normal transition ${
                      isActive
                        ? 'bg-[#F26A0F] text-white shadow-sm'
                        : 'text-[#334155] hover:bg-white/80 hover:text-[#111827]'
                    }`
                  }
                >
                  {item.label}
                  {item.to === '/alarms' && activeAlarmCount > 0 && (
                    <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[12px] font-medium leading-none text-white">
                      {activeAlarmCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right simulation controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleRunning}
                className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
                  isRunning
                    ? 'border-slate-300 bg-white/90 text-[#111827] hover:bg-white'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {isRunning ? 'Pause' : 'Start'}
              </button>

              <div
                className="inline-flex overflow-hidden rounded-full border border-slate-200 bg-white/85 p-0.5"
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
                      className={`rounded-full px-2.5 py-1 text-[12px] font-normal transition ${
                        selected
                          ? 'bg-[#111827] text-white'
                          : 'text-[#475569] hover:bg-slate-100'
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
                className="rounded-full border border-slate-200 bg-white/85 px-3.5 py-1.5 text-[12px] font-medium text-[#334155] transition hover:bg-white"
              >
                Reset
              </button>
            </div>
          </div>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
