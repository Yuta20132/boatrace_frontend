import { Alert, Container, Skeleton, Stack, Tabs, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import type { AnalysisObservation } from '../features/analysis/api';
import { AnalysisSection } from '../features/analysis/AnalysisSection';
import { EvidenceDrawer } from '../features/analysis/EvidenceDrawer';
import { useAnalysis } from '../features/analysis/useAnalysis';
import { useEvidence } from '../features/analysis/useEvidence';
import { fetchOdds } from '../features/odds/api';
import { joinOdds } from '../features/odds/joinOdds';
import { OddsSnapshotMeta } from '../features/odds/OddsSnapshotMeta';
import { fetchPrediction } from '../features/predictions/api';
import { assignPredictionRanks } from '../features/predictions/combinations';
import { TopCombinations } from '../features/predictions/TopCombinations';
import { TrifectaTable } from '../features/predictions/TrifectaTable';
import { fetchRaceDetail } from '../features/races/api';
import { AsOfControls } from '../features/races/AsOfControls';
import { EntryTable } from '../features/races/EntryTable';
import { RaceConditions } from '../features/races/RaceConditions';
import { RaceHeader } from '../features/races/RaceHeader';
import { WeatherSummary } from '../features/races/WeatherSummary';
import { withdrawnBoatNumbers } from '../features/races/entryDisplay';
import { fetchRaceResult } from '../features/results/api';
import { ResultSection } from '../features/results/ResultSection';
import { parseAsOfParam } from '../lib/asOf';
import styles from './RaceDetailPage.module.css';

const tabs = ['overview', 'trifectas', 'result'] as const;

export function RaceDetailPage() {
  const { raceId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') ?? 'overview';
  const asOf = parseAsOfParam(searchParams.get('as_of'));
  const scenario = searchParams.get('scenario');
  const tab = tabs.includes(requestedTab as (typeof tabs)[number])
    ? requestedTab
    : 'overview';
  const predictionLimit = tab === 'overview' ? 5 : 120;
  const [evidenceOpened, setEvidenceOpened] = useState(false);
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const evidenceTriggerRef = useRef<HTMLButtonElement | null>(null);

  const detailQuery = useQuery({
    queryKey: [...keys.detail(raceId, asOf), scenario],
    queryFn: ({ signal }) => fetchRaceDetail(raceId, asOf, signal),
    enabled: Boolean(raceId),
  });

  const predictionId = detailQuery.data?.data.prediction_id ?? null;
  const predictionStatus = detailQuery.data?.data.prediction_status ?? null;

  const predictionQuery = useQuery({
    queryKey: [...keys.prediction(predictionId ?? '', asOf, predictionLimit), scenario],
    queryFn: ({ signal }) =>
      fetchPrediction(predictionId ?? '', predictionLimit, asOf, signal),
    enabled:
      Boolean(predictionId) &&
      predictionStatus === 'ready' &&
      (tab === 'overview' || tab === 'trifectas' || tab === 'result'),
  });

  const resultQuery = useQuery({
    queryKey: [...keys.result(raceId), scenario],
    queryFn: ({ signal }) => fetchRaceResult(raceId, signal),
    enabled: Boolean(raceId) && tab === 'result' && !asOf,
  });

  const oddsQuery = useQuery({
    queryKey: [...keys.odds(raceId, asOf), scenario],
    queryFn: ({ signal }) => fetchOdds(raceId, asOf, null, signal),
    enabled: tab === 'trifectas',
  });

  const predictionPublished =
    Boolean(predictionId) && predictionStatus === 'ready';
  const predictionInvalid = predictionStatus === 'unavailable';
  const analysisQuery = useAnalysis({
    predictionId,
    predictionPublished,
    predictionInvalid,
    asOf,
    closingAtUtc: detailQuery.data?.data.closing_at_utc ?? null,
    detailAnalysisStatus: detailQuery.data?.data.analysis?.status ?? null,
    scenario,
  });
  const evidenceQuery = useEvidence(
    predictionId,
    asOf,
    evidenceOpened,
    scenario,
  );

  useEffect(() => {
    setEvidenceOpened(false);
    setSelectedEvidenceIds([]);
  }, [raceId, predictionId, asOf]);

  if (requestedTab === 'result' && asOf) {
    const params = new URLSearchParams(searchParams);
    params.set('tab', 'overview');
    return <Navigate to={`/races/${raceId}?${params.toString()}`} replace />;
  }

  if (detailQuery.isPending) {
    return (
      <Container py="md" size="xl">
        <Skeleton height={240} />
      </Container>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <Container py="md" size="xl">
        <FetchError error={detailQuery.error} onRetry={() => void detailQuery.refetch()} />
      </Container>
    );
  }

  const detail = detailQuery.data.data;
  const showPrediction = detail.prediction_status === 'ready';
  const trifectas = showPrediction
    ? (predictionQuery.data?.data.trifectas ?? detail.prediction?.trifectas ?? [])
    : [];
  const rankedTrifectas = assignPredictionRanks(trifectas);
  const joined = joinOdds(
    rankedTrifectas,
    oddsQuery.data?.data.items ?? [],
  ).map((row, index) => ({
    ...row,
    rank: rankedTrifectas[index]?.rank ?? index + 1,
  }));
  const firstPlaceProbabilities = showPrediction
    ? (predictionQuery.data?.data.first_place_probabilities ??
      detail.prediction?.first_place_probabilities ??
      null)
    : null;
  const withdrawnBoats = withdrawnBoatNumbers(detail.entries);
  const allCombinationsParams = new URLSearchParams(searchParams);
  allCombinationsParams.set('tab', 'trifectas');
  const allCombinationsTo = `/races/${raceId}?${allCombinationsParams.toString()}`;

  return (
    <Container py="md" size="xl" className={styles.page}>
      <Stack>
        <Link to="/races">開催一覧へ戻る</Link>
        <div className={styles.header}>
          <RaceHeader
            stadiumName={detail.stadium_name}
            raceNumber={detail.race_number}
            closingAtUtc={detail.closing_at_utc}
            raceStatus={detail.race_status}
            asOf={asOf}
            updatedAtUtc={detailQuery.dataUpdatedAt ? new Date(detailQuery.dataUpdatedAt).toISOString() : null}
          />
          <AsOfControls
            asOf={asOf}
            onSelectAsOf={(nextAsOf) => {
              const params = new URLSearchParams(searchParams);
              params.set('as_of', nextAsOf);
              if (params.get('tab') === 'result') {
                params.set('tab', 'overview');
              }
              setSearchParams(params);
            }}
            onReturnToLatest={() => {
              const params = new URLSearchParams(searchParams);
              params.delete('as_of');
              setSearchParams(params);
            }}
          />
        </div>
        {detail.conditions_provisional?.cancelled === true ? (
          <Alert color="red">このレースは中止です。</Alert>
        ) : null}
        {withdrawnBoats.length > 0 ? (
          <Alert color="orange">
            {withdrawnBoats.map((entryNumber) => `${entryNumber}号艇`).join('、')}
            が欠場です。
          </Alert>
        ) : null}
        {detail.prediction_status === 'pending' ? (
          <Alert>予測待ち</Alert>
        ) : null}
        {detail.prediction_status === 'unavailable' ? (
          <Alert color="yellow">このレースの予測は利用できません。</Alert>
        ) : null}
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
            <div className={styles.overview}>
              <Stack className={styles.main}>
                <WeatherSummary weather={detail.weather} />
                <RaceConditions
                  conditions={detail.conditions_provisional}
                  entries={detail.entries}
                />
                <EntryTable
                  entries={detail.entries}
                  firstPlaceProbabilities={firstPlaceProbabilities}
                />
              </Stack>
              <div className={styles.top}>
                {showPrediction ? (
                  predictionQuery.isError ? (
                    <FetchError
                      error={predictionQuery.error}
                      onRetry={() => void predictionQuery.refetch()}
                    />
                  ) : (
                    <TopCombinations
                      trifectas={trifectas}
                      allCombinationsTo={allCombinationsTo}
                    />
                  )
                ) : detail.prediction_status === 'pending' ? (
                  <Text>予測待ちのため上位組番はありません</Text>
                ) : (
                  <Text>予測を表示できません</Text>
                )}
              </div>
              <div className={styles.analysis}>
                <AnalysisSection
                  predictionPublished={predictionPublished}
                  status={
                    analysisQuery.analysis?.status ??
                    detail.analysis?.status ??
                    null
                  }
                  payload={
                    analysisQuery.analysis?.payload ??
                    detail.analysis?.payload ??
                    null
                  }
                  failed={analysisQuery.isError}
                  limitReached={analysisQuery.limitReached}
                  onRecheck={() => {
                    void analysisQuery.refetch();
                  }}
                  onOpenEvidence={(
                    observation: AnalysisObservation,
                    trigger: HTMLButtonElement,
                  ) => {
                    evidenceTriggerRef.current = trigger;
                    setSelectedEvidenceIds(observation.evidence_ids);
                    setEvidenceOpened(true);
                  }}
                />
              </div>
            </div>
          </Tabs.Panel>
          <Tabs.Panel value="trifectas" pt="md">
            {!showPrediction ? (
              <Text>
                {detail.prediction_status === 'pending'
                  ? '予測待ちのため全組番はありません'
                  : '予測を表示できません'}
              </Text>
            ) : predictionQuery.isPending ? (
              <Skeleton height={240} />
            ) : predictionQuery.isError ? (
              <FetchError
                error={predictionQuery.error}
                onRetry={() => void predictionQuery.refetch()}
              />
            ) : (
              <Stack>
                <OddsSnapshotMeta
                  snapshot={oddsQuery.data?.data ?? null}
                  asOf={asOf}
                />
                {oddsQuery.isError ? (
                  <FetchError
                    error={oddsQuery.error}
                    onRetry={() => void oddsQuery.refetch()}
                  />
                ) : null}
                <TrifectaTable
                  rows={joined}
                  oddsPending={oddsQuery.isPending}
                  oddsUnavailable={oddsQuery.isError}
                  oddsSortLabel={
                    asOf ? '指定時点の倍率で並べ替え' : '最新倍率で並べ替え'
                  }
                />
              </Stack>
            )}
          </Tabs.Panel>
          <Tabs.Panel value="result" pt="md">
            {resultQuery.isPending ? (
              <Skeleton height={160} />
            ) : resultQuery.isError ? (
              <FetchError
                error={resultQuery.error}
                onRetry={() => void resultQuery.refetch()}
              />
            ) : (
              <ResultSection
                result={resultQuery.data?.data ?? null}
                rankedTrifectas={
                  predictionQuery.data?.data.trifectas
                    ? assignPredictionRanks(predictionQuery.data.data.trifectas)
                    : null
                }
              />
            )}
          </Tabs.Panel>
        </Tabs>
        <EvidenceDrawer
          opened={evidenceOpened}
          onClose={() => {
            setEvidenceOpened(false);
            evidenceTriggerRef.current?.focus();
          }}
          evidenceIds={selectedEvidenceIds}
          evidenceList={evidenceQuery.data?.data ?? null}
          loading={evidenceQuery.isPending && evidenceOpened}
          failed={evidenceQuery.isError}
        />
      </Stack>
    </Container>
  );
}
