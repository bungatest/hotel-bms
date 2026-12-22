import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart } from '../components/charts/BarChart';
import { ElectricalSldDiagram } from '../components/common/ElectricalSldDiagram';
import { EquipmentMonitoringView } from '../components/common/EquipmentMonitoringView';
import { useBmsStore } from '../store/useBmsStore';

export function EnergyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const equipmentMap = useBmsStore((state) => state.equipment);
  const selectedId = searchParams.get('equipment') ?? 'mdp-01';

  const energyComparison = useMemo(() => {
    const ids = ['mdp-01', 'sdp-01', 'pm-01', 'gen-01', 'pv-01'];
    return {
      labels: ids.map((id) => equipmentMap[id]?.meta.name ?? id),
      values: ids.map((id) => Number((equipmentMap[id]?.latest.raw.power ?? 0).toFixed(1))),
    };
  }, [equipmentMap]);

  return (
    <div className="space-y-4">
      <ElectricalSldDiagram
        selectedId={selectedId}
        onSelect={(id) => setSearchParams({ equipment: id })}
      />

      <section className="glass-card p-5">
        <div className="mb-2">
          <h3 className="text-[14px] font-medium text-[#111827]">
            Perbandingan Daya Sistem Elektrikal (kW)
          </h3>
          <p className="text-[12px] text-[#475569]">
            Live comparison MDP, SDP, Power Meter, Generator Set, dan Solar PV.
          </p>
        </div>
        <BarChart
          heightClass="h-52"
          labels={energyComparison.labels}
          yAxisName="kW"
          series={[
            {
              name: 'Active Power',
              unit: 'kW',
              color: '#F26A0F',
              data: energyComparison.values,
            },
          ]}
        />
      </section>

      <EquipmentMonitoringView
        group="electrical"
        title="Electrical System Monitoring"
        subtitle="Pemantauan real-time MDP, SDP, Power Meter, Generator Set, dan Solar PV rooftop."
      />
    </div>
  );
}
