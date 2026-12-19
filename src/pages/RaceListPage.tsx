import { Container, Skeleton, Stack, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import { fetchRaces, fetchStadiums } from '../features/races/api';
import { RaceFilters } from '../features/races/RaceFilters';
import { RaceList } from '../features/races/RaceList';
import { todayInJapan } from '../lib/datetime';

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

function stadiumLabel(
  stadium: number | null,
  stadiums: { stadium_number: number; name: string }[],
): string {
  if (stadium === null) {
    return '全場';
  }
  return (
    stadiums.find((item) => item.stadium_number === stadium)?.name ??
    (stadium === 24 ? '大村' : String(stadium))
  );
}

export function RaceListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const date = searchParams.get('date') ?? todayInJapan();
  const stadium = parseStadium(searchParams.get('stadium'));
  const scenario = searchParams.get('scenario');

  useEffect(() => {
    if (searchParams.get('date') && searchParams.get('stadium')) {
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.set('date', date);
    params.set('stadium', stadium === null ? 'all' : String(stadium));
    setSearchParams(params, { replace: true });
  }, [date, searchParams, setSearchParams, stadium]);

  const stadiumsQuery = useQuery({
    queryKey: ['stadiums'],
    queryFn: ({ signal }) => fetchStadiums(signal),
  });

  const racesQuery = useQuery({
    queryKey: [...keys.races(date, stadium), scenario],
    queryFn: ({ signal }) => fetchRaces(date, stadium, signal),
  });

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

  return (
    <Container py="md">
      <Stack>
        <Title order={1}>開催一覧</Title>
        <RaceFilters
          date={date}
          stadium={stadium}
          stadiumName={stadiumLabel(stadium, stadiumsQuery.data?.data ?? [])}
          stadiums={stadiumsQuery.data?.data ?? []}
          updatedAtUtc={updatedAtUtc}
          onDateChange={(nextDate) => updateParams({ date: nextDate })}
          onStadiumChange={(nextStadium) => updateParams({ stadium: nextStadium })}
          onReload={() => {
            void stadiumsQuery.refetch();
            void racesQuery.refetch();
          }}
        />
        {racesQuery.isPending ? <Skeleton height={160} /> : null}
        {racesQuery.isError ? (
          <FetchError error={racesQuery.error} onRetry={() => void racesQuery.refetch()} />
        ) : null}
        {racesQuery.data ? <RaceList races={racesQuery.data.data} /> : null}
      </Stack>
    </Container>
  );
}
