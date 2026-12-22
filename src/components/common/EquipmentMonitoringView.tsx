import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EQUIPMENT_CATALOG } from '../../config/equipmentCatalog';
import { useBmsStore } from '../../store/useBmsStore';
import type { EquipmentGroup } from '../../types/bms';
import { TimeSeriesChart } from '../charts/TimeSeriesChart';
import { TwinScene } from '../twin/TwinScene';
import { PumpFaultControls } from './PumpFaultControls';
import { StatusBadge } from './StatusBadge';

interface EquipmentMonitoringViewProps {
  readonly group: EquipmentGroup;
  readonly title: string;
  readonly subtitle: string;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function EquipmentMonitoringView({
  group,
  title,
  subtitle,
}: EquipmentMonitoringViewProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const equipmentMap = useBmsStore((state) => state.equipment);

  const items = useMemo(
    () =>
      EQUIPMENT_CATALOG.filter(
        (item) =>
          item.group === group ||
          // Generator standby is also monitored in Utilities using the same store record.
          (group === 'utilities' && item.id === 'gen-01'),
      ),
    [group],
  );

  const requestedId = searchParams.get('equipment');
  const hasInvalidRequestedId = Boolean(
    requestedId && !items.some((item) => item.id === requestedId),
  );
  const selectedId =
    requestedId && !hasInvalidRequestedId
      ? requestedId
      : (items[0]?.id ?? '');

  const selectedState = equipmentMap[selectedId];

  const chartData = useMemo(() => {
    const history = selectedState?.history ?? [];
    const labels = history.map((sample) => formatTime(sample.timestamp));
    const primary = history.map((sample) => sample.primaryValue);
    const hasSecondary = history.some((sample) => sample.secondaryValue !== undefined);
    const secondary = history.map((sample) => sample.secondaryValue ?? 0);

    return { labels, primary, hasSecondary, secondary };
  }, [selectedState?.history]);

  return (
    <div className="space-y-4">
      <section className="glass-card p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
          {group === 'electrical' ? 'Electrical System' : 'Utilities System'}
        </p>
        <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        {hasInvalidRequestedId && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[12px] font-medium text-amber-900"
          >
            Equipment dengan ID <code>{requestedId}</code> tidak ditemukan pada
            kelompok {group}. Menampilkan peralatan pertama sebagai gantinya.
          </div>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((meta) => {
          const item = equipmentMap[meta.id];
          if (!item) {
            return null;
          }
          const isSelected = meta.id === selectedId;
          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => setSearchParams({ equipment: meta.id })}
              className={`glass-card flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 ${
                isSelected
                  ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-[#eef1f0]'
                  : 'hover:border-orange-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    {meta.name}
                  </span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {meta.floorLabel}
                  </span>
                </div>
                <div className="mt-2">
                  <StatusBadge status={item.status} />
                </div>
              </div>

              <div className="mt-3">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  {item.latest.primaryLabel}
                </p>
                <p className="text-lg font-bold text-slate-900">
                  {item.latest.primaryValue.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    {item.latest.primaryUnit}
                  </span>
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {selectedState && (
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="glass-card space-y-4 p-5 lg:col-span-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedState.meta.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedState.meta.location} &middot; {selectedState.meta.floorLabel}
                </p>
              </div>
              <StatusBadge status={selectedState.status} />
            </div>

            <dl className="divide-y divide-slate-200/80 rounded-2xl bg-slate-50/80 px-4 py-1 text-sm">
              {selectedState.latest.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="flex items-center justify-between py-2.5"
                >
                  <dt className="text-slate-500">{metric.label}</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {metric.value.toFixed(metric.decimals ?? 1)}
                    {metric.unit ? (
                      <span className="ml-1 font-sans text-xs font-normal text-slate-500">
                        {metric.unit}
                      </span>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="space-y-2 border-t border-slate-200/80 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Simulasi Manual Status
              </p>
              <PumpFaultControls
                equipmentId={selectedState.meta.id}
                equipmentName={selectedState.meta.name}
              />
            </div>
          </div>

          <div className="glass-card p-5 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Live Telemetry Trend &mdash; {selectedState.meta.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Update terakhir: {formatTime(selectedState.latest.timestamp)}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {selectedState.history.length} sampel
              </span>
            </div>

            <TimeSeriesChart
              heightClass="h-64"
              labels={chartData.labels}
              yAxisName={selectedState.latest.primaryUnit}
              secondaryYAxisName={
                chartData.hasSecondary
                  ? selectedState.latest.secondaryUnit
                  : undefined
              }
              series={[
                {
                  name: selectedState.latest.primaryLabel,
                  unit: selectedState.latest.primaryUnit,
                  color: '#f97316',
                  data: chartData.primary,
                  yAxisIndex: 0,
                },
                ...(chartData.hasSecondary && selectedState.latest.secondaryLabel
                  ? [
                      {
                        name: selectedState.latest.secondaryLabel,
                        unit: selectedState.latest.secondaryUnit,
                        color: '#0ea5e9',
                        data: chartData.secondary,
                        yAxisIndex: 1 as const,
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </section>
      )}

      <section className="space-y-2">
        <div className="px-1">
          <h3 className="text-[14px] font-medium text-[#111827]">
            Sinkronisasi 3D Digital Twin
          </h3>
          <p className="text-[12px] text-[#475569]">
            Memilih kartu di atas menyorot objek 3D, dan mengklik objek 3D memilih
            kartu yang sama (via <code>?equipment=&lt;id&gt;</code>).
          </p>
        </div>
        <TwinScene
          heightClass="h-[460px]"
          groupFilter={group}
          selectedEquipmentId={selectedId}
          onSelectEquipment={(id) => {
            if (items.some((item) => item.id === id)) {
              setSearchParams({ equipment: id });
            }
          }}
        />
      </section>
    </div>
  );
}
