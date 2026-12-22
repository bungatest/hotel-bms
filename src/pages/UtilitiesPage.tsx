import { EquipmentMonitoringView } from '../components/common/EquipmentMonitoringView';

export function UtilitiesPage() {
  return (
    <EquipmentMonitoringView
      group="utilities"
      title="Utilities System Monitoring"
      subtitle="Pemantauan real-time Chiller, Water Pump, Water Storage Tank, Cooling Tower, dan HVAC System."
    />
  );
}
