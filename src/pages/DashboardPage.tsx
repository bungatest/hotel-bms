import { useMemo } from 'react';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { PumpFaultControls } from '../components/common/PumpFaultControls';
import { StatusBadge } from '../components/common/StatusBadge';
import { MAX_HISTORY_POINTS, PUMP_01_ID } from '../config/equipmentCatalog';
import { useBmsStore } from '../store/useBmsStore';

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function DashboardPage() {
  const pump = useBmsStore((state) => state.equipment[PUMP_01_ID]);
  const isRunning = useBmsStore((state) => state.isRunning);
  const speedMultiplier = useBmsStore((state) => state.speedMultiplier);

  const chartData = useMemo(() => {
    const history = pump?.history ?? [];
    return {
      labels: history.map((sample) => formatTime(sample.timestamp)),
      flowRate: history.map((sample) => sample.flowRateLpm),
      pressure: history.map((sample) => sample.pressureBar),
      frequency: history.map((sample) => sample.frequencyHz),
    };
  }, [pump?.history]);

  if (!pump) {
    return null;
  }

  const { latest, meta, status } = pump;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold text-white">{meta.name}</h2>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-slate-400">
            {meta.location} &middot; Simulasi:{' '}
            <span className="text-slate-200">
              {isRunning ? `Running (${speedMultiplier}x)` : 'Paused'}
            </span>{' '}
            &middot; Update terakhir: {formatTime(latest.timestamp)}
          </p>
        </div>

        <PumpFaultControls equipmentId={meta.id} equipmentName={meta.name} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Flow Rate
          </p>
          <p className="mt-2 text-2xl font-semibold text-sky-400">
            {latest.flowRateLpm.toFixed(1)}{' '}
            <span className="text-sm font-normal text-slate-400">L/min</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Pressure
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {latest.pressureBar.toFixed(2)}{' '}
            <span className="text-sm font-normal text-slate-400">bar</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Frequency
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">
            {latest.frequencyHz.toFixed(2)}{' '}
            <span className="text-sm font-normal text-slate-400">Hz</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Power (Optional)
          </p>
          <p className="mt-2 text-2xl font-semibold text-violet-400">
            {latest.powerKw !== undefined ? latest.powerKw.toFixed(2) : '—'}{' '}
            <span className="text-sm font-normal text-slate-400">kW</span>
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Real-Time Telemetry Trend ({meta.name})
            </h3>
            <p className="text-xs text-slate-400">
              Menampilkan maks. {MAX_HISTORY_POINTS} sampel terakhir (ring buffer)
            </p>
          </div>
          <span className="text-xs text-slate-400">
            Sampel aktif: {pump.history.length}
          </span>
        </div>

        <TimeSeriesChart
          labels={chartData.labels}
          yAxisName="Flow / Freq"
          secondaryYAxisName="Pressure"
          series={[
            {
              name: 'Flow Rate',
              unit: 'L/min',
              color: '#38bdf8',
              data: chartData.flowRate,
              yAxisIndex: 0,
            },
            {
              name: 'Frequency',
              unit: 'Hz',
              color: '#fbbf24',
              data: chartData.frequency,
              yAxisIndex: 0,
            },
            {
              name: 'Pressure',
              unit: 'bar',
              color: '#34d399',
              data: chartData.pressure,
              yAxisIndex: 1,
            },
          ]}
        />
      </section>
    </div>
  );
}
