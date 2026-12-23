import { useMemo, useState } from 'react';
import { BarChart } from '../components/charts/BarChart';
import { TimeSeriesChart } from '../components/charts/TimeSeriesChart';
import { EQUIPMENT_CATALOG } from '../config/equipmentCatalog';
import {
  buildExportableDataset,
  DAILY_ENERGY_MOCK,
  MONTHLY_ENERGY_MOCK,
  triggerJsonDownload,
} from '../config/mockDataset';
import { useBmsStore } from '../store/useBmsStore';

type PeriodFilter = '15m' | '1h' | '24h' | '7d' | '30d';

const PERIOD_OPTIONS: readonly { id: PeriodFilter; label: string; slices: number }[] = [
  { id: '15m', label: '15 Menit', slices: 12 },
  { id: '1h', label: '1 Jam', slices: 24 },
  { id: '24h', label: '24 Jam', slices: 40 },
  { id: '7d', label: '7 Hari', slices: 50 },
  { id: '30d', label: '30 Hari', slices: 60 },
];

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function HistoryPage() {
  const equipmentMap = useBmsStore((state) => state.equipment);
  const [selectedId, setSelectedId] = useState<string>('chiller-01');
  const [period, setPeriod] = useState<PeriodFilter>('1h');

  const selectedState = equipmentMap[selectedId];
  const periodDef = PERIOD_OPTIONS.find((item) => item.id === period) ?? PERIOD_OPTIONS[1]!;

  const historySlice = useMemo(() => {
    const history = selectedState?.history ?? [];
    return history.slice(-periodDef.slices);
  }, [selectedState?.history, periodDef.slices]);

  const telemetryChart = useMemo(
    () => ({
      labels: historySlice.map((sample) => formatTime(sample.timestamp)),
      primary: historySlice.map((sample) => sample.primaryValue),
      secondary: historySlice.map((sample) => sample.secondaryValue ?? 0),
      hasSecondary: historySlice.some((sample) => sample.secondaryValue !== undefined),
    }),
    [historySlice],
  );

  const mdpKw = equipmentMap['mdp-01']?.latest.raw.power ?? 310;
  const totalEnergyTodayKwh = useMemo(
    () => Math.round(DAILY_ENERGY_MOCK.reduce((acc, row) => acc + row.energyKwh, 0) + mdpKw * 0.8),
    [mdpKw],
  );
  const totalEnergyMonthKwh = useMemo(
    () => MONTHLY_ENERGY_MOCK.reduce((acc, row) => acc + row.energyKwh, 0),
    [],
  );

  const performanceComparison = useMemo(() => {
    const compareItems = EQUIPMENT_CATALOG.filter((item) =>
      ['mdp-01', 'sdp-01', 'chiller-01', 'pump-01', 'pump-02', 'pv-01'].includes(item.id),
    );
    return {
      labels: compareItems.map((item) => item.name),
      values: compareItems.map((item) =>
        Number((equipmentMap[item.id]?.latest.raw.power ?? equipmentMap[item.id]?.latest.primaryValue ?? 0).toFixed(1)),
      ),
    };
  }, [equipmentMap]);

  const handleExportJson = () => {
    const dataset = buildExportableDataset(equipmentMap, totalEnergyTodayKwh);
    triggerJsonDownload('hotel-bms-mock-dataset.json', dataset);
  };

  return (
    <div className="space-y-4">
      <section className="glass-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
            Historical Data &amp; Analytics
          </p>
          <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            Historical Trends
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Analisis tren telemetry, konsumsi energi harian/bulanan, dan ekspor dataset simulasi.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="rounded-full bg-[#F26A0F] px-4 py-2 text-[12px] font-medium text-white shadow-sm transition hover:bg-[#d95d0a]"
        >
          Export Dataset (JSON)
        </button>
      </section>

      {/* Filters */}
      <section className="glass-card flex flex-wrap items-center justify-between gap-3 p-4">
        <label className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#334155]">
          Equipment:
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[12px] text-[#111827] outline-none focus:border-[#F26A0F]"
          >
            {EQUIPMENT_CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.floorLabel})
              </option>
            ))}
          </select>
        </label>

        <div
          className="inline-flex flex-wrap rounded-full bg-slate-900/[0.045] p-0.5"
          role="group"
          aria-label="Filter periode waktu"
        >
          {PERIOD_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${
                period === item.id
                  ? 'bg-[#F26A0F] text-white shadow-sm'
                  : 'text-[#334155] hover:bg-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Selected Equipment Historical Telemetry */}
      {selectedState && (
        <section className="glass-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-medium text-[#111827]">
                Historical Telemetry &mdash; {selectedState.meta.name}
              </h3>
              <p className="text-[12px] text-[#475569]">
                Menampilkan {historySlice.length} sampel terakhir (periode {periodDef.label}) &middot; Simulasi berbasis ring buffer maks. 60 sampel
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-600">
              {selectedState.meta.floorLabel} &middot; {selectedState.meta.location}
            </span>
          </div>

          <TimeSeriesChart
            heightClass="h-64"
            labels={telemetryChart.labels}
            yAxisName={selectedState.latest.primaryUnit}
            secondaryYAxisName={
              telemetryChart.hasSecondary
                ? selectedState.latest.secondaryUnit
                : undefined
            }
            series={[
              {
                name: selectedState.latest.primaryLabel,
                unit: selectedState.latest.primaryUnit,
                color: '#F26A0F',
                data: telemetryChart.primary,
                yAxisIndex: 0,
              },
              ...(telemetryChart.hasSecondary && selectedState.latest.secondaryLabel
                ? [
                    {
                      name: selectedState.latest.secondaryLabel,
                      unit: selectedState.latest.secondaryUnit,
                      color: '#0ea5e9',
                      data: telemetryChart.secondary,
                      yAxisIndex: 1 as const,
                    },
                  ]
                : []),
            ]}
          />
        </section>
      )}

      {/* Daily & Monthly Energy Consumption */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass-card p-5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-medium text-[#111827]">
                Konsumsi Energi Harian (kWh)
              </h3>
              <p className="text-[12px] text-[#475569]">
                Profil beban 24 jam vs produksi Solar PV
              </p>
            </div>
            <span className="font-mono text-[13px] font-semibold text-[#F26A0F]">
              {totalEnergyTodayKwh.toLocaleString('id-ID')} kWh
            </span>
          </div>

          <BarChart
            heightClass="h-60"
            labels={DAILY_ENERGY_MOCK.map((row) => row.label)}
            yAxisName="kWh"
            series={[
              {
                name: 'Grid Consumption',
                unit: 'kWh',
                color: '#F26A0F',
                data: DAILY_ENERGY_MOCK.map((row) => row.energyKwh),
              },
              {
                name: 'Solar PV',
                unit: 'kWh',
                color: '#16a34a',
                data: DAILY_ENERGY_MOCK.map((row) => row.solarKwh),
              },
            ]}
          />
        </div>

        <div className="glass-card p-5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-medium text-[#111827]">
                Konsumsi Energi Bulanan (kWh)
              </h3>
              <p className="text-[12px] text-[#475569]">
                Rekapitulasi tahun berjalan (simulasi)
              </p>
            </div>
            <span className="font-mono text-[13px] font-semibold text-[#111827]">
              {(totalEnergyMonthKwh / 1000).toFixed(0)} MWh
            </span>
          </div>

          <BarChart
            heightClass="h-60"
            labels={MONTHLY_ENERGY_MOCK.map((row) => row.label)}
            yAxisName="kWh"
            series={[
              {
                name: 'Total Energy',
                unit: 'kWh',
                color: '#2563eb',
                data: MONTHLY_ENERGY_MOCK.map((row) => row.energyKwh),
              },
              {
                name: 'Solar Offset',
                unit: 'kWh',
                color: '#16a34a',
                data: MONTHLY_ENERGY_MOCK.map((row) => row.solarKwh),
              },
            ]}
          />
        </div>
      </section>

      {/* Equipment Performance Comparison */}
      <section className="glass-card p-5">
        <div className="mb-2">
          <h3 className="text-[14px] font-medium text-[#111827]">
            Equipment Performance Comparison (Live)
          </h3>
          <p className="text-[12px] text-[#475569]">
            Perbandingan nilai daya/operasi aktif antar peralatan utama hotel.
          </p>
        </div>

        <BarChart
          heightClass="h-56"
          labels={performanceComparison.labels}
          yAxisName="kW / Primary"
          series={[
            {
              name: 'Active Output',
              color: '#334155',
              data: performanceComparison.values,
            },
          ]}
        />
      </section>
    </div>
  );
}
