import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { AlarmsPage } from '../pages/AlarmsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EnergyPage } from '../pages/EnergyPage';
import { HistoryPage } from '../pages/HistoryPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { TwinPage } from '../pages/TwinPage';
import { UtilitiesPage } from '../pages/UtilitiesPage';

export const router = createBrowserRouter(
  [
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
          element: <HistoryPage />,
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
  ],
  { basename: import.meta.env.BASE_URL },
);
