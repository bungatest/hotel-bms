import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { AlarmsPage } from '../pages/AlarmsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { TwinPage } from '../pages/TwinPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'energy',
        element: (
          <PlaceholderPage
            title="Energy Monitoring"
            description="Monitoring MDP, SDP, dan Generator akan ditambahkan pada tahap berikutnya."
          />
        ),
      },
      {
        path: 'utilities',
        element: (
          <PlaceholderPage
            title="Utilities Monitoring"
            description="Monitoring Chiller, Water Tank, Cooling Tower, Pump tambahan, dan HVAC akan ditambahkan pada tahap berikutnya."
          />
        ),
      },
      {
        path: 'history',
        element: (
          <PlaceholderPage
            title="Historical Trends"
            description="Analisis riwayat multi-equipment dan filter rentang waktu akan ditambahkan pada tahap berikutnya."
          />
        ),
      },
      {
        path: 'alarms',
        element: <AlarmsPage />,
      },
      {
        path: 'twin',
        element: <TwinPage />,
      },
    ],
  },
]);
