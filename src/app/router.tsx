import { createBrowserRouter, Navigate } from 'react-router';
import { RaceDetailPage } from '../pages/RaceDetailPage';
import { RaceListPage } from '../pages/RaceListPage';
import { RacerPage } from '../pages/RacerPage';
import { todayInJapan } from '../lib/datetime';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={`/races?date=${todayInJapan()}&stadium=24`} replace />,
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
    path: '/racers/:racerNumber',
    element: <RacerPage />,
  },
]);
