import { createBrowserRouter, Navigate, Outlet, ScrollRestoration } from 'react-router';
import { PaperHistoryPage } from '../pages/PaperHistoryPage';
import { RaceDetailPage } from '../pages/RaceDetailPage';
import { RaceListPage } from '../pages/RaceListPage';
import { RacerPage } from '../pages/RacerPage';
import { todayInJapan } from '../lib/datetime';

function RootLayout() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: (
          <Navigate to={`/races?date=${todayInJapan()}&stadium=24`} replace />
        ),
      },
      {
        path: '/races',
        element: <RaceListPage />,
      },
      {
        path: '/races/:raceId',
        element: <RaceDetailPage />,
      },
      {
        path: '/paper',
        element: <PaperHistoryPage />,
      },
      {
        path: '/racers/:racerNumber',
        element: <RacerPage />,
      },
    ],
  },
]);
