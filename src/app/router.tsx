import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { AlarmsPage } from '../pages/AlarmsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EnergyPage } from '../pages/EnergyPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { TwinPage } from '../pages/TwinPage';
import { UtilitiesPage } from '../pages/UtilitiesPage';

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
        element: <EnergyPage />,
      },
      {
        path: 'utilities',
        element: <UtilitiesPage />,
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
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
