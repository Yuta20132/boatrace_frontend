import { Container, Skeleton, Stack } from '@mantine/core';
import { IconHistory } from '@tabler/icons-react';
import { Link } from 'react-router';
import styles from './RaceListPage.module.css';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import { StaleUpdateNotice } from '../components/StaleUpdateNotice';
import { fetchRaces, fetchStadiums } from '../features/races/api';
import { RaceFilters } from '../features/races/RaceFilters';
import { RaceList } from '../features/races/RaceList';
import { todayInJapan } from '../lib/datetime';
import {
  readListScroll,
  rememberListContext,
} from '../lib/listNavigation';

function parseStadium(value: string | null): number | null {
  if (!value) {
    return 24;
  }
  if (value === 'all') {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 24;
}

function stadiumParam(stadium: number | null): string {
  return stadium === null ? 'all' : String(stadium);
}

function stadiumLabel(
  stadium: number | null,
  stadiums: { stadium_number: number; stadium_name: string }[],
): string {
  if (stadium === null) {
    return '全場';
  }
  return (
    stadiums.find((item) => item.stadium_number === stadium)?.stadium_name ??
    (stadium === 24 ? '大村' : String(stadium))
  );
}

export function RaceListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const date = searchParams.get('date') ?? todayInJapan();
  const requestedStadium = parseStadium(searchParams.get('stadium'));
  const scenario = searchParams.get('scenario');

  const stadiumsQuery = useQuery({
    queryKey: ['stadiums'],
    queryFn: ({ signal }) => fetchStadiums(signal),
  });

  const racesQuery = useQuery({
    queryKey: [...keys.races(date, null), scenario],
    queryFn: ({ signal }) => fetchRaces(date, null, signal),
  });

  const races = racesQuery.data?.data;
  const activeNumbers = new Set(races?.map((race) => race.stadium_number));
  const activeStadiums = (stadiumsQuery.data?.data ?? []).filter((item) =>
    activeNumbers.has(item.stadium_number),
  );
  const stadium = races && requestedStadium !== null && !activeNumbers.has(requestedStadium)
    ? null
    : requestedStadium;
  const stadiumQuery = stadiumParam(stadium);
  const visibleRaces = stadium === null
    ? races
    : races?.filter((race) => race.stadium_number === stadium);

  useEffect(() => {
    if (searchParams.get('date') && searchParams.get('stadium') === stadiumQuery) {
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.set('date', date);
    params.set('stadium', stadiumQuery);
    setSearchParams(params, { replace: true });
  }, [date, searchParams, setSearchParams, stadiumQuery]);

  useEffect(() => {
    rememberListContext({ date, stadium: stadiumQuery });
  }, [date, stadiumQuery]);

  useEffect(() => {
    if (!racesQuery.data) {
      return;
    }
    const saved = readListScroll(`${date}:${stadiumQuery}`);
    if (saved === null) {
      return;
    }
    window.scrollTo(0, saved);
  }, [date, racesQuery.data, stadiumQuery]);

  function updateParams(next: { date?: string; stadium?: number | null }) {
    const params = new URLSearchParams(searchParams);
    params.set('date', next.date ?? date);
    const nextStadium = next.stadium === undefined ? stadium : next.stadium;
    if (nextStadium === null) {
      params.set('stadium', 'all');
    } else {
      params.set('stadium', String(nextStadium));
    }
    setSearchParams(params);
  }

  const updatedAtUtc = racesQuery.dataUpdatedAt
    ? new Date(racesQuery.dataUpdatedAt).toISOString()
    : null;
  const showStale = racesQuery.isError && Boolean(racesQuery.data);
  const showInitialError = racesQuery.isError && !racesQuery.data;

  return (
    <>
      <header className={styles.bar}>
        <Container size="lg" className={styles.nav}>
          <div className={styles.brand}>
            <svg width="41" height="32" viewBox="0 0 41 32" aria-hidden="true">
              <path fill="#1557db" d="M0 18 13 2h23l-5 6H16l-3 4h14l-5 6z"/>
              <path fill="#08b8d8" d="M0 21h24l12-15h5L26 27H5z"/>
            </svg>
            BOAT RACE
          </div>
          <Link to={`/paper?start_date=${date}&end_date=${date}`}>
            <IconHistory size={19} /> 仮想購入履歴
          </Link>
        </Container>
      </header>
      <Container component="main" size="lg" py="lg">
        <Stack gap="lg">
          <RaceFilters
            date={date}
            stadium={stadium}
            stadiumName={stadiumLabel(stadium, stadiumsQuery.data?.data ?? [])}
            stadiums={activeStadiums}
            updatedAtUtc={updatedAtUtc}
            onDateChange={(nextDate) => updateParams({ date: nextDate })}
            onStadiumChange={(nextStadium) => updateParams({ stadium: nextStadium })}
            refreshing={racesQuery.isFetching || stadiumsQuery.isFetching}
            onReload={() => {
              void stadiumsQuery.refetch();
              void racesQuery.refetch();
            }}
          />
          {stadiumsQuery.isPending ? <Skeleton height={36} /> : null}
          {racesQuery.isPending ? <Skeleton height={160} /> : null}
          {showInitialError ? (
            <FetchError error={racesQuery.error} onRetry={() => void racesQuery.refetch()} />
          ) : null}
          {showStale ? (
            <StaleUpdateNotice
              lastFetchedAtUtc={updatedAtUtc}
              onRetry={() => void racesQuery.refetch()}
            />
          ) : null}
          {visibleRaces ? (
            <RaceList
              races={visibleRaces}
              stadiums={stadiumsQuery.data?.data ?? []}
              listDate={date}
              listStadium={stadiumQuery}
            />
          ) : null}
        </Stack>
      </Container>
    </>
  );
}
