import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { ActiveAlarmsPanel } from '../components/common/ActiveAlarmsPanel';
import { PumpFaultControls } from '../components/common/PumpFaultControls';
import { SimulationControlPanel } from '../components/common/SimulationControlPanel';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  TwinScene,
  type TwinGroupFilter,
} from '../components/twin/TwinScene';
import {
  EQUIPMENT_CATALOG,
  MAX_HISTORY_POINTS,
  PUMP_01_ID,
} from '../config/equipmentCatalog';
import {
  DAILY_ENERGY_MOCK,
  MONTHLY_ENERGY_MOCK,
} from '../config/mockDataset';
import { SIMULATION_THRESHOLDS } from '../config/simulationThresholds';
import { useBmsStore } from '../store/useBmsStore';

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function CardArrowLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-200 bg-white/80 text-[13px] text-[#334155] transition hover:border-[#F26A0F] hover:text-[#F26A0F]"
    >
      ↗
    </Link>
  );
}

export function DashboardPage() {
  const [groupFilter, setGroupFilter] = useState<TwinGroupFilter>('all');
  const equipmentMap = useBmsStore((state) => state.equipment);
  const pump = equipmentMap[PUMP_01_ID];
  const mdp = equipmentMap['mdp-01'];
  const pv = equipmentMap['pv-01'];
  const tank = equipmentMap['tank-01'];

  const summary = useMemo(() => {
    let normal = 0;
    let warning = 0;
    let critical = 0;
    let offline = 0;

    for (const meta of EQUIPMENT_CATALOG) {
      const status = equipmentMap[meta.id]?.status ?? 'offline';
      if (status === 'normal') normal += 1;
      else if (status === 'warning') warning += 1;
      else if (status === 'critical') critical += 1;
      else offline += 1;
    }

    return { normal, warning, critical, offline, total: EQUIPMENT_CATALOG.length };
  }, [equipmentMap]);

  const chartData = useMemo(() => {
    const history = pump?.history ?? [];
    return {
      labels: history.map((sample) => formatTime(sample.timestamp)),
      flowRate: history.map((sample) => sample.pump?.flowRateLpm ?? 0),
      pressure: history.map((sample) => sample.pump?.pressureBar ?? 0),
      frequency: history.map((sample) => sample.pump?.frequencyHz ?? 0),
    };
  }, [pump?.history]);

  const loadPct = Math.min(100, Math.round(((mdp?.latest.primaryValue ?? 0) / 500) * 100));
  const pvPct = Math.min(100, Math.round(((pv?.latest.primaryValue ?? 0) / 100) * 100));
  const tankPct = Math.min(100, Math.round(tank?.latest.primaryValue ?? 0));

  const mdpKw = mdp?.latest.raw.power ?? 0;
  const mdpVoltage = mdp?.latest.raw.voltageV ?? 398;
  const mdpCurrentA = Math.round(
    ((mdp?.latest.raw.currentPct ?? 0) / 100) *
      SIMULATION_THRESHOLDS.ratings.mdpCurrentRatingA,
  );
  const mdpPf = mdp?.latest.raw.powerFactor ?? 0.94;
  const dailyEnergyKwh = useMemo(
    () =>
      Math.round(
        DAILY_ENERGY_MOCK.reduce((acc, row) => acc + row.energyKwh, 0) +
          mdpKw * 0.8,
      ),
    [mdpKw],
  );
  const monthlyEnergyKwh = useMemo(
    () => MONTHLY_ENERGY_MOCK.reduce((acc, row) => acc + row.energyKwh, 0),
    [],
  );

  const energyTrendData = useMemo(() => {
    const history = mdp?.history ?? [];
    return {
      labels: history.map((sample) => formatTime(sample.timestamp)),
      demandKw: history.map((sample) => sample.raw.power ?? 0),
      currentPct: history.map((sample) => sample.raw.currentPct ?? 0),
    };
  }, [mdp?.history]);

  return (
    <div className="space-y-3">
      {/* Main Hero Area: thin icon rail + floating left/right cards + large central 3D hotel */}
      <section className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        {/* Left column: Page title, thin outline icon rail & KPI summary */}
        <aside className="flex flex-col gap-3 xl:col-span-3">
          <div className="flex items-start gap-3 px-1 pt-1">
            <div className="min-w-0">
              <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.025em] text-[#111827]">
                Hotel Energy &amp; Utilities
              </h2>
              <p className="mt-1 text-[12px] font-normal text-[#475569]">
                Monitor produksi, beban elektrikal, dan utilitas gedung secara real-time.
              </p>
            </div>
          </div>

          {/* Left thin outline icon rail (desktop horizontal pill on small screens) */}
          <div className="flex flex-wrap items-center gap-2 px-1">
            <button
              type="button"
              onClick={() => setGroupFilter('all')}
              title="Semua sistem"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-normal transition ${
                groupFilter === 'all'
                  ? 'border-[#F26A0F] bg-[#F26A0F] text-white'
                  : 'border-white/90 bg-white/80 text-[#334155] hover:bg-white'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" strokeLinecap="round" />
              </svg>
              <span>All</span>
            </button>

            <button
              type="button"
              onClick={() => setGroupFilter('electrical')}
              title="Sorot Electrical System"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-normal transition ${
                groupFilter === 'electrical'
                  ? 'border-[#F26A0F] bg-[#F26A0F] text-white'
                  : 'border-white/90 bg-white/80 text-[#334155] hover:bg-white'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true">
                <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" strokeLinejoin="round" />
              </svg>
              <span>Electrical</span>
            </button>

            <button
              type="button"
              onClick={() => setGroupFilter('utilities')}
              title="Sorot Utilities System"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-normal transition ${
                groupFilter === 'utilities'
                  ? 'border-[#F26A0F] bg-[#F26A0F] text-white'
                  : 'border-white/90 bg-white/80 text-[#334155] hover:bg-white'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true">
                <path d="M12 2.5s6.5 6.8 6.5 11.5a6.5 6.5 0 1 1-13 0c0-4.7 6.5-11.5 6.5-11.5Z" />
              </svg>
              <span>Utilities</span>
            </button>
          </div>

          <div className="glass-card space-y-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[12px] font-medium text-[#c2410c]">
                  ● Live
                </span>
                <h3 className="text-[14px] font-medium text-[#111827]">
                  Ringkasan Energi
                </h3>
              </div>
              <CardArrowLink to="/energy" label="Buka Electrical Monitoring" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[12px] font-normal text-[#475569]">MDP Load</p>
                <p className="mt-0.5 text-[24px] font-medium leading-tight tracking-[-0.02em] text-[#111827]">
                  {(mdp?.latest.primaryValue ?? 0).toFixed(0)}
                  <span className="ml-1 text-[12px] font-normal text-[#475569]">kW</span>
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#F26A0F]"
                    style={{ width: `${loadPct}%` }}
                  />
                </div>
              </div>

              <div>
                <p className="text-[12px] font-normal text-[#475569]">Solar PV</p>
                <p className="mt-0.5 text-[24px] font-medium leading-tight tracking-[-0.02em] text-[#111827]">
                  {(pv?.latest.primaryValue ?? 0).toFixed(0)}
                  <span className="ml-1 text-[12px] font-normal text-[#475569]">kW</span>
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#F26A0F]"
                    style={{ width: `${pvPct}%` }}
                  />
                </div>
              </div>
            </div>

            {pump && (
              <div className="space-y-3 border-t border-slate-200/80 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[14px] font-medium text-[#111827]">
                      {pump.meta.name}
                    </h4>
                    <StatusBadge status={pump.status} />
                  </div>
                  <CardArrowLink
                    to={`/utilities?equipment=${pump.meta.id}`}
                    label="Buka Pump-01 Monitoring"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 text-[12px]">
                  <div className="rounded-2xl bg-slate-50/90 px-2.5 py-2">
                    <div className="text-[12px] font-normal text-[#475569]">Flow</div>
                    <div className="font-mono text-[14px] font-medium text-[#111827]">
                      {(pump.latest.pump?.flowRateLpm ?? 0).toFixed(0)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-50/90 px-2.5 py-2">
                    <div className="text-[12px] font-normal text-[#475569]">Bar</div>
                    <div className="font-mono text-[14px] font-medium text-[#111827]">
                      {(pump.latest.pump?.pressureBar ?? 0).toFixed(1)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-50/90 px-2.5 py-2">
                    <div className="text-[12px] font-normal text-[#475569]">Hz</div>
                    <div className="font-mono text-[14px] font-medium text-[#111827]">
                      {(pump.latest.pump?.frequencyHz ?? 0).toFixed(0)}
                    </div>
                  </div>
                </div>

                <PumpFaultControls
                  equipmentId={pump.meta.id}
                  equipmentName={pump.meta.name}
                />
              </div>
            )}
          </div>
        </aside>

        {/* Center Hero: 3D Isometric Hotel Cutaway */}
        <div className="xl:col-span-6">
          <TwinScene
            heightClass="h-[460px] sm:h-[520px] xl:h-full xl:min-h-[540px]"
            groupFilter={groupFilter}
            onGroupFilterChange={setGroupFilter}
          />
        </div>

        {/* Right column: Prominent Active Alarms + System Conditions */}
        <aside className="flex flex-col gap-3 xl:col-span-3">
          <ActiveAlarmsPanel />

          <section className="glass-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-medium text-[#111827]">
                Status Peralatan
              </h3>
              <span className="text-[12px] font-normal text-[#475569]">
                {summary.total} unit
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3">
                <div className="text-[12px] font-medium text-emerald-800">
                  ✓ Normal
                </div>
                <div className="mt-0.5 text-[28px] font-normal leading-none text-emerald-950">
                  {summary.normal}
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3">
                <div className="text-[12px] font-medium text-amber-800">
                  ▲ Warning
                </div>
                <div className="mt-0.5 text-[28px] font-normal leading-none text-amber-950">
                  {summary.warning}
                </div>
              </div>
              <div className="rounded-2xl border border-red-200 bg-red-50/80 p-3">
                <div className="text-[12px] font-medium text-red-800">
                  ✕ Critical
                </div>
                <div className="mt-0.5 text-[28px] font-normal leading-none text-red-950">
                  {summary.critical}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-3">
                <div className="text-[12px] font-medium text-slate-700">
                  ○ Offline
                </div>
                <div className="mt-0.5 text-[28px] font-normal leading-none text-slate-900">
                  {summary.offline}
                </div>
              </div>
            </div>
          </section>
        </aside>
      </section>

      {/* KPI Strip: Total Energy, Real-Time Demand, Voltage, Current, PF, Daily/Monthly */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="glass-card p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Total Energy (Hari)</p>
          <p className="mt-1 font-mono text-[20px] font-medium leading-tight text-[#111827]">
            {dailyEnergyKwh.toLocaleString('id-ID')}
            <span className="ml-1 font-sans text-[11px] font-normal text-[#475569]">kWh</span>
          </p>
        </div>
        <div className="glass-card p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Real-Time Demand</p>
          <p className="mt-1 font-mono text-[20px] font-medium leading-tight text-[#F26A0F]">
            {mdpKw.toFixed(1)}
            <span className="ml-1 font-sans text-[11px] font-normal text-[#475569]">kW</span>
          </p>
        </div>
        <div className="glass-card p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Voltage (L-L)</p>
          <p className="mt-1 font-mono text-[20px] font-medium leading-tight text-[#111827]">
            {mdpVoltage.toFixed(1)}
            <span className="ml-1 font-sans text-[11px] font-normal text-[#475569]">V</span>
          </p>
        </div>
        <div className="glass-card p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Current (MDP)</p>
          <p className="mt-1 font-mono text-[20px] font-medium leading-tight text-[#111827]">
            {mdpCurrentA}
            <span className="ml-1 font-sans text-[11px] font-normal text-[#475569]">A</span>
          </p>
        </div>
        <div className="glass-card p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Power Factor</p>
          <p className="mt-1 font-mono text-[20px] font-medium leading-tight text-[#111827]">
            {mdpPf.toFixed(2)}
            <span className="ml-1 font-sans text-[11px] font-normal text-[#475569]">PF</span>
          </p>
        </div>
        <div className="glass-card p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Energi Bulanan</p>
          <p className="mt-1 font-mono text-[20px] font-medium leading-tight text-[#111827]">
            {(monthlyEnergyKwh / 1000).toFixed(0)}
            <span className="ml-1 font-sans text-[11px] font-normal text-[#475569]">MWh</span>
          </p>
        </div>
      </section>

      {/* Bottom floating cards: Energy Trend + Pump-01 Trend + Balance */}
      <section className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="glass-card p-4 sm:p-5 lg:col-span-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-medium text-[#111827]">
                Tren Konsumsi Energi (MDP)
              </h3>
              <p className="text-[12px] font-normal text-[#475569]">
                Power Demand (kW) &amp; Current (%)
              </p>
            </div>
            <CardArrowLink to="/energy" label="Buka Electrical Monitoring" />
          </div>

          <TimeSeriesChart
            heightClass="h-56"
            labels={energyTrendData.labels}
            yAxisName="kW"
            secondaryYAxisName="%"
            series={[
              {
                name: 'Power Demand',
                unit: 'kW',
                color: '#F26A0F',
                data: energyTrendData.demandKw,
                yAxisIndex: 0,
              },
              {
                name: 'Current Load',
                unit: '%',
                color: '#2563eb',
                data: energyTrendData.currentPct,
                yAxisIndex: 1,
              },
            ]}
          />
        </div>

        <div className="glass-card p-4 sm:p-5 lg:col-span-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-medium text-[#111827]">
                Tren Telemetry Pump-01
              </h3>
              <p className="text-[12px] font-normal text-[#475569]">
                Maks. {MAX_HISTORY_POINTS} sampel terakhir (ring buffer)
              </p>
            </div>
            <CardArrowLink
              to={`/utilities?equipment=${PUMP_01_ID}`}
              label="Buka Utilities Monitoring"
            />
          </div>

          <TimeSeriesChart
            heightClass="h-56"
            labels={chartData.labels}
            yAxisName="Flow / Freq"
            secondaryYAxisName="Pressure"
            series={[
              {
                name: 'Flow Rate',
                unit: 'L/min',
                color: '#F26A0F',
                data: chartData.flowRate,
                yAxisIndex: 0,
              },
              {
                name: 'Frequency',
                unit: 'Hz',
                color: '#2563eb',
                data: chartData.frequency,
                yAxisIndex: 0,
              },
              {
                name: 'Pressure',
                unit: 'bar',
                color: '#16a34a',
                data: chartData.pressure,
                yAxisIndex: 1,
              },
            ]}
          />
        </div>

        <div className="glass-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-medium text-[#111827]">
                Energy &amp; Utilities Balance
              </h3>
              <p className="text-[12px] font-normal text-[#475569]">
                Kapasitas operasional saat ini
              </p>
            </div>
            <CardArrowLink to="/utilities" label="Buka Utilities" />
          </div>

          <div className="my-4 flex items-baseline gap-2">
            <span className="text-[28px] font-medium leading-none tracking-[-0.02em] text-[#111827]">
              {((mdp?.latest.primaryValue ?? 0) - (pv?.latest.primaryValue ?? 0)).toFixed(0)}
            </span>
            <span className="text-[12px] font-normal text-[#475569]">
              kW net demand
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <div className="mb-1 flex justify-between text-[12px]">
                <span className="text-[#475569]">MDP Demand</span>
                <span className="font-mono font-medium text-[#111827]">{loadPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#F26A0F] transition-all duration-300"
                  style={{ width: `${loadPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[12px]">
                <span className="text-[#475569]">Solar PV Output</span>
                <span className="font-mono font-medium text-[#111827]">{pvPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#F26A0F]/75 transition-all duration-300"
                  style={{ width: `${pvPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[12px]">
                <span className="text-[#475569]">Water Tank Level</span>
                <span className="font-mono font-medium text-[#111827]">{tankPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${tankPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simulation Control Panel with 6 mandatory fault scenarios */}
      <SimulationControlPanel />
    </div>
  );
}
