import { Container, Group, Skeleton, Stack, Tabs, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import { AnalysisSection } from '../features/analysis/AnalysisSection';
import { fetchOdds } from '../features/odds/api';
import { joinOdds } from '../features/odds/joinOdds';
import { fetchPrediction } from '../features/predictions/api';
import { TopCombinations } from '../features/predictions/TopCombinations';
import { TrifectaTable } from '../features/predictions/TrifectaTable';
import { fetchRaceDetail } from '../features/races/api';
import { EntryTable } from '../features/races/EntryTable';
import { RaceHeader } from '../features/races/RaceHeader';
import { ResultSection } from '../features/results/ResultSection';

const tabs = ['overview', 'trifectas', 'result'] as const;

export function RaceDetailPage() {
  const { raceId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') ?? 'overview';
  const asOf = searchParams.get('as_of');
  const tab = tabs.includes(requestedTab as (typeof tabs)[number])
    ? requestedTab
    : 'overview';

  if (requestedTab === 'result' && asOf) {
    const params = new URLSearchParams(searchParams);
    params.set('tab', 'overview');
    return <Navigate to={`/races/${raceId}?${params.toString()}`} replace />;
  }

  const detailQuery = useQuery({
    queryKey: keys.detail(raceId, asOf),
    queryFn: ({ signal }) => fetchRaceDetail(raceId, asOf, signal),
    enabled: Boolean(raceId),
  });

  const predictionId = detailQuery.data?.data.prediction_id ?? null;

  const predictionQuery = useQuery({
    queryKey: keys.prediction(predictionId ?? '', asOf, tab === 'trifectas' ? 120 : 5),
    queryFn: ({ signal }) =>
      fetchPrediction(predictionId ?? '', tab === 'trifectas' ? 120 : 5, asOf, signal),
    enabled: Boolean(predictionId) && (tab === 'overview' || tab === 'trifectas'),
  });

  const oddsQuery = useQuery({
    queryKey: keys.odds(raceId, asOf),
    queryFn: ({ signal }) => fetchOdds(raceId, asOf, null, signal),
    enabled: tab === 'trifectas',
  });

  if (detailQuery.isPending) {
    return (
      <Container py="md">
        <Skeleton height={240} />
      </Container>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <Container py="md">
        <FetchError error={detailQuery.error} onRetry={() => void detailQuery.refetch()} />
      </Container>
    );
  }

  const detail = detailQuery.data.data;
  const trifectas = predictionQuery.data?.data.trifectas ?? detail.prediction?.trifectas ?? [];
  const joined = joinOdds(trifectas, oddsQuery.data?.data.items ?? []);

  return (
    <Container py="md">
      <Stack>
        <Link to="/races">開催一覧へ戻る</Link>
        <RaceHeader
          stadiumName={detail.stadium_name}
          raceNumber={detail.race_number}
          closingAtUtc={detail.closing_at_utc}
          raceStatus={detail.race_status}
          asOf={asOf}
          updatedAtUtc={detailQuery.dataUpdatedAt ? new Date(detailQuery.dataUpdatedAt).toISOString() : null}
        />
        <Tabs
          value={tab}
          onChange={(value) => {
            const params = new URLSearchParams(searchParams);
            params.set('tab', value ?? 'overview');
            setSearchParams(params);
          }}
        >
          <Tabs.List>
            <Tabs.Tab value="overview">概要</Tabs.Tab>
            <Tabs.Tab value="trifectas">全組番・オッズ</Tabs.Tab>
            <Tabs.Tab value="result">確定結果</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="overview" pt="md">
            <Group align="start" grow preventGrowOverflow={false} wrap="wrap">
              <Stack>
                <Text>
                  風速 {detail.weather.wind_speed_mps ?? '—'} / 波高{' '}
                  {detail.weather.wave_height_cm ?? '—'} / 水温{' '}
                  {detail.weather.water_temperature_c ?? '—'}
                </Text>
                <EntryTable
                  entries={detail.entries}
                  firstPlaceProbabilities={
                    predictionQuery.data?.data.first_place_probabilities ??
                    detail.prediction?.first_place_probabilities ??
                    null
                  }
                />
              </Stack>
              <Stack>
                <TopCombinations trifectas={trifectas} />
                <AnalysisSection
                  status={detail.analysis?.status ?? null}
                  summary={detail.analysis?.payload?.summary ?? null}
                  observations={detail.analysis?.payload?.observations ?? []}
                  limitations={detail.analysis?.payload?.limitations ?? []}
                />
              </Stack>
            </Group>
          </Tabs.Panel>
          <Tabs.Panel value="trifectas" pt="md">
            {oddsQuery.isError ? (
              <FetchError error={oddsQuery.error} onRetry={() => void oddsQuery.refetch()} />
            ) : (
              <TrifectaTable rows={joined} />
            )}
          </Tabs.Panel>
          <Tabs.Panel value="result" pt="md">
            <ResultSection status={asOf ? null : 'pending'} />
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Container>
  );
}
