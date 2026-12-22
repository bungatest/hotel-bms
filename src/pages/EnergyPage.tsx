import { EquipmentMonitoringView } from '../components/common/EquipmentMonitoringView';

export function EnergyPage() {
  return (
    <EquipmentMonitoringView
      group="electrical"
      title="Electrical System Monitoring"
      subtitle="Pemantauan real-time MDP, SDP, Power Meter, Generator Set, dan Solar PV rooftop."
    />
  );
}
