import { SiteHeader } from '../components/SiteHeader';
import { Alert, Button, Container, Group, Skeleton, Stack, Tabs, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import { StaleUpdateNotice } from '../components/StaleUpdateNotice';
import type { AnalysisObservation } from '../features/analysis/api';
import { AnalysisSection } from '../features/analysis/AnalysisSection';
import { EvidenceDrawer } from '../features/analysis/EvidenceDrawer';
import { useAnalysis } from '../features/analysis/useAnalysis';
import { useEvidence } from '../features/analysis/useEvidence';
import { fetchOdds } from '../features/odds/api';
import { joinOdds, oddsOnlyRows } from '../features/odds/joinOdds';
import { OddsSnapshotMeta } from '../features/odds/OddsSnapshotMeta';
import { fetchPaperPredictions } from '../features/paper/api';
import { PaperComparison } from '../features/paper/PaperComparison';
import { fetchPrediction } from '../features/predictions/api';
import { assignPredictionRanks } from '../features/predictions/combinations';
import { TopCombinations } from '../features/predictions/TopCombinations';
import { TrifectaTable } from '../features/predictions/TrifectaTable';
import { fetchRaceDetail, fetchStadiums } from '../features/races/api';
import { AsOfControls } from '../features/races/AsOfControls';
import { EntryTable } from '../features/races/EntryTable';
import { RaceConditions } from '../features/races/RaceConditions';
import { RaceHeader } from '../features/races/RaceHeader';
import { WeatherSummary } from '../features/races/WeatherSummary';
import { withdrawnBoatNumbers } from '../features/races/entryDisplay';
import { raceStatusLabel, stadiumNameFor } from '../features/races/listDisplay';
import { unavailablePredictionReason } from '../features/races/unavailableReason';
import { useRaceLiveUpdates } from '../features/races/useRaceLiveUpdates';
import { fetchRaceResult } from '../features/results/api';
import { ResultSection } from '../features/results/ResultSection';
import { parseAsOfParam } from '../lib/asOf';
import { todayInJapan } from '../lib/datetime';
import { listHref, readListContext } from '../lib/listNavigation';
import {
  READY_DETAIL_REFETCH_INTERVAL_MS,
  shouldRefetchReadyDetail,
} from '../lib/liveUpdates';
import { useTabHidden } from '../lib/useTabHidden';
import styles from './RaceDetailPage.module.css';

const tabs = ['overview', 'trifectas', 'result', 'paper'] as const;

function lastFetchedAtUtc(updatedAt: number): string | null {
  return updatedAt ? new Date(updatedAt).toISOString() : null;
}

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
  const [oddsView, setOddsView] = useState<'latest' | 'prediction'>('latest');
  const evidenceTriggerRef = useRef<HTMLButtonElement | null>(null);
  const tabHidden = useTabHidden();
  const listContext = {
    date: searchParams.get('date') ?? readListContext()?.date ?? todayInJapan(),
    stadium:
      searchParams.get('stadium') ?? readListContext()?.stadium ?? '24',
  };

  const stadiumsQuery = useQuery({
    queryKey: ['stadiums'],
    queryFn: ({ signal }) => fetchStadiums(signal),
  });

  const detailQuery = useQuery({
    queryKey: [...keys.detail(raceId, asOf), scenario],
    queryFn: ({ signal }) => fetchRaceDetail(raceId, asOf, signal),
    enabled: Boolean(raceId),
    refetchInterval: (query) => {
      const data = query.state.data?.data;
      return shouldRefetchReadyDetail({
        asOf,
        tabHidden,
        screenActive: true,
        closingAtUtc: data?.race.closed_at_utc,
        predictionStatus: data?.race.prediction_status ?? null,
      })
        ? READY_DETAIL_REFETCH_INTERVAL_MS
        : false;
    },
    refetchIntervalInBackground: false,
  });

  const race = detailQuery.data?.data.race ?? null;
  const predictionId = detailQuery.data?.data.prediction?.prediction_id ?? null;
  const predictionStatus = race?.prediction_status ?? null;

  useRaceLiveUpdates({
    raceId,
    asOf,
    closingAtUtc: race?.closed_at_utc ?? null,
    predictionStatus,
    predictionId,
    scenario,
    screenActive: true,
  });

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

  const paperQuery = useQuery({
    queryKey: [...keys.paper(raceId, asOf), scenario],
    queryFn: ({ signal }) => fetchPaperPredictions(raceId, asOf, signal),
    enabled: Boolean(raceId) && tab === 'paper',
  });

  const predictionAtUtc =
    predictionQuery.data?.data.prediction_at_utc ??
    detailQuery.data?.data.prediction?.prediction_at_utc ??
    null;
  const viewingPredictionOdds =
    !asOf && oddsView === 'prediction' && Boolean(predictionAtUtc);
  const oddsAsOf = viewingPredictionOdds ? predictionAtUtc : asOf;

  const oddsQuery = useQuery({
    queryKey: [...keys.odds(raceId, oddsAsOf), scenario],
    queryFn: ({ signal }) => fetchOdds(raceId, oddsAsOf, signal),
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
    closingAtUtc: race?.closed_at_utc ?? null,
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
    setOddsView('latest');
  }, [raceId, predictionId, asOf]);

  if (requestedTab === 'result' && asOf) {
    const params = new URLSearchParams(searchParams);
    params.set('tab', 'overview');
    return <Navigate to={`/races/${raceId}?${params.toString()}`} replace />;
  }

  const backTo = listHref(listContext, todayInJapan());
  const detail = detailQuery.data?.data ?? null;
  const showPrediction = detail?.race.prediction_status === 'ready';
  const trifectas = showPrediction
    ? (predictionQuery.data?.data.trifectas ??
      detail?.prediction?.top_trifectas ??
      [])
    : [];
  const rankedTrifectas = assignPredictionRanks(trifectas);
  const oddsItems = oddsQuery.data?.data.trifectas ?? [];
  const joined = showPrediction
    ? joinOdds(rankedTrifectas, oddsItems).map((row, index) => ({
        ...row,
        rank: rankedTrifectas[index]?.rank ?? index + 1,
      }))
    : oddsOnlyRows(oddsItems);
  const firstPlaceProbabilities = showPrediction
    ? (predictionQuery.data?.data.first_place_probabilities ?? null)
    : null;
  const withdrawnBoats = detail
    ? withdrawnBoatNumbers(detail.conditions)
    : [];
  const allCombinationsParams = new URLSearchParams(searchParams);
  allCombinationsParams.set('tab', 'trifectas');
  const allCombinationsTo = `/races/${raceId}?${allCombinationsParams.toString()}`;
  const detailStale = detailQuery.isError && Boolean(detailQuery.data);
  const oddsColumnHeading = asOf
    ? '指定時点の倍率'
    : viewingPredictionOdds
      ? '予測時点の倍率'
      : '最新倍率';
  const oddsSortLabel = asOf
    ? '指定時点の倍率で並べ替え'
    : viewingPredictionOdds
      ? '予測時点の倍率で並べ替え'
      : '最新倍率で並べ替え';
  const stadiumName = race
    ? stadiumNameFor(race.stadium_number, stadiumsQuery.data?.data ?? [])
    : '';

  return (
    <>
    <SiteHeader backTo={backTo} />
    <Container component="main" py="md" size="xl" className={styles.page}>
      <Stack gap="sm">
        {!detail && detailQuery.isPending ? (
          <>
            <Skeleton height={88} />
            <Skeleton height={40} />
            <div className={styles.overview}>
              <Stack className={styles.main}>
                <Skeleton height={48} />
                <Skeleton height={240} />
              </Stack>
              <div className={styles.top}>
                <Skeleton height={180} />
              </div>
              <div className={styles.analysis}>
                <Skeleton height={160} />
              </div>
            </div>
          </>
        ) : null}
        {!detail && detailQuery.isError ? (
          <FetchError
            error={detailQuery.error}
            onRetry={() => void detailQuery.refetch()}
          />
        ) : null}
        {detail && race ? (
          <>
            <div className={styles.header}>
              <RaceHeader
                stadiumName={
                  stadiumName === String(race.stadium_number) &&
                  race.stadium_number === 24
                    ? '大村'
                    : stadiumName
                }
                raceDate={
                  import.meta.env.VITE_USE_MOCKS === 'true'
                    ? searchParams.get('date') ?? race.race_date
                    : race.race_date
                }
                raceNumber={race.race_number}
                closingAtUtc={race.closed_at_utc}
                raceStatus={raceStatusLabel(race)}
                asOf={asOf}
                updatedAtUtc={lastFetchedAtUtc(detailQuery.dataUpdatedAt)}
              />
            </div>
            {detailStale ? (
              <StaleUpdateNotice
                lastFetchedAtUtc={lastFetchedAtUtc(detailQuery.dataUpdatedAt)}
                onRetry={() => void detailQuery.refetch()}
              />
            ) : null}
            {detail.conditions.is_cancelled === true ? (
              <Alert color="red">このレースは中止です。</Alert>
            ) : null}
            {withdrawnBoats.length > 0 ? (
              <Alert color="orange">
                {withdrawnBoats.map((entryNumber) => `${entryNumber}号艇`).join('、')}
                が欠場です。
              </Alert>
            ) : null}
            {race.prediction_status === 'pending' ? (
              <Alert>予測待ち</Alert>
            ) : null}
            {race.prediction_status === 'unavailable' ? (
              <Alert color="yellow">{unavailablePredictionReason(detail)}</Alert>
            ) : null}
            <details className={styles.controls} open={Boolean(asOf)}>
              <summary>参照時刻を変更</summary>
              <AsOfControls
                key={asOf ?? raceId}
                defaultTime={predictionAtUtc ?? race.closed_at_utc}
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
            </details>
            <Tabs
              value={tab}
              onChange={(value) => {
                const params = new URLSearchParams(searchParams);
                params.set('tab', value ?? 'overview');
                setSearchParams(params);
              }}
            >
              <Tabs.List className={styles.tabs}>
                <Tabs.Tab value="overview">概要</Tabs.Tab>
                <Tabs.Tab value="trifectas">全組番・オッズ</Tabs.Tab>
                <Tabs.Tab value="result">確定結果</Tabs.Tab>
                <Tabs.Tab value="paper">仮想購入</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="overview" pt="md">
                <div className={styles.overview}>
                  <Stack className={styles.main}>
                    <h2 className={styles.heading}>出走表・展示</h2>
                    <WeatherSummary weather={detail.weather} tides={detail.tides} />
                    <RaceConditions conditions={detail.conditions} />
                    <EntryTable
                      prediction={showPrediction ? predictionQuery.data?.data : undefined}
                      weather={detail.weather}
                      entries={detail.entries}
                      conditions={detail.conditions}
                      firstPlaceProbabilities={firstPlaceProbabilities}
                    />
                  </Stack>
                  <div className={styles.top}>
                    {showPrediction ? (
                      predictionQuery.isPending && !predictionQuery.data ? (
                        <Skeleton height={180} />
                      ) : predictionQuery.isError && !predictionQuery.data ? (
                        <FetchError
                          error={predictionQuery.error}
                          onRetry={() => void predictionQuery.refetch()}
                        />
                      ) : (
                        <>
                          {predictionQuery.isError ? (
                            <StaleUpdateNotice
                              lastFetchedAtUtc={lastFetchedAtUtc(
                                predictionQuery.dataUpdatedAt,
                              )}
                              onRetry={() => void predictionQuery.refetch()}
                            />
                          ) : null}
                          <TopCombinations
                            trifectas={trifectas}
                            allCombinationsTo={allCombinationsTo}
                          />
                        </>
                      )
                    ) : race.prediction_status === 'pending' ? (
                      <Text>予測待ちのため上位組番はありません</Text>
                    ) : (
                      <Text>予測を表示できません</Text>
                    )}
                  </div>
                  <div className={styles.analysis}>
                    {predictionPublished &&
                    analysisQuery.isPending &&
                    !analysisQuery.data &&
                    !detail.analysis ? (
                      <Skeleton height={160} />
                    ) : (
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
                          setSelectedEvidenceIds(observation.evidence_ids ?? []);
                          setEvidenceOpened(true);
                        }}
                      />
                    )}
                  </div>
                </div>
              </Tabs.Panel>
              <Tabs.Panel className={styles.sheet} value="trifectas" pt="md">
                {showPrediction && predictionQuery.isPending && !predictionQuery.data ? (
                  <Skeleton height={240} />
                ) : showPrediction && predictionQuery.isError && !predictionQuery.data ? (
                  <FetchError
                    error={predictionQuery.error}
                    onRetry={() => void predictionQuery.refetch()}
                  />
                ) : (
                  <Stack>
                    {race.prediction_status === 'pending' ? (
                      <Text>予測待ちのため確率はありません。オッズは表示します。</Text>
                    ) : null}
                    {race.prediction_status === 'unavailable' ? (
                      <Text>予測を表示できません。オッズは表示します。</Text>
                    ) : null}
                    {predictionQuery.isError ? (
                      <StaleUpdateNotice
                        lastFetchedAtUtc={lastFetchedAtUtc(
                          predictionQuery.dataUpdatedAt,
                        )}
                        onRetry={() => void predictionQuery.refetch()}
                      />
                    ) : null}
                    {!asOf ? (
                      <Group>
                        <Button
                          variant={oddsView === 'latest' ? 'filled' : 'default'}
                          onClick={() => setOddsView('latest')}
                        >
                          最新倍率
                        </Button>
                        <Button
                          variant={
                            oddsView === 'prediction' ? 'filled' : 'default'
                          }
                          onClick={() => setOddsView('prediction')}
                          disabled={!predictionAtUtc}
                        >
                          予測時点の倍率
                        </Button>
                      </Group>
                    ) : null}
                    <OddsSnapshotMeta
                      snapshot={oddsQuery.data?.data ?? null}
                      asOf={asOf}
                      predictionAtUtc={viewingPredictionOdds ? predictionAtUtc : null}
                    />
                    {oddsQuery.isError && !oddsQuery.data ? (
                      <FetchError
                        error={oddsQuery.error}
                        onRetry={() => void oddsQuery.refetch()}
                      />
                    ) : null}
                    {oddsQuery.isError && oddsQuery.data ? (
                      <StaleUpdateNotice
                        lastFetchedAtUtc={lastFetchedAtUtc(
                          oddsQuery.dataUpdatedAt,
                        )}
                        onRetry={() => void oddsQuery.refetch()}
                      />
                    ) : null}
                    {oddsQuery.isPending && !oddsQuery.data && !showPrediction ? (
                      <Skeleton height={240} />
                    ) : (
                      <TrifectaTable
                        key={raceId}
                        raceId={raceId}
                        rows={joined}
                        oddsPending={oddsQuery.isPending && !oddsQuery.data}
                        oddsUnavailable={oddsQuery.isError && !oddsQuery.data}
                        oddsSortLabel={oddsSortLabel}
                        oddsColumnHeading={oddsColumnHeading}
                      />
                    )}
                  </Stack>
                )}
              </Tabs.Panel>
              <Tabs.Panel className={styles.sheet} value="result" pt="md">
                {resultQuery.isPending && !resultQuery.data ? (
                  <Skeleton height={160} />
                ) : resultQuery.isError && !resultQuery.data ? (
                  <FetchError
                    error={resultQuery.error}
                    onRetry={() => void resultQuery.refetch()}
                  />
                ) : (
                  <>
                    {resultQuery.isError ? (
                      <StaleUpdateNotice
                        lastFetchedAtUtc={lastFetchedAtUtc(
                          resultQuery.dataUpdatedAt,
                        )}
                        onRetry={() => void resultQuery.refetch()}
                      />
                    ) : null}
                    <ResultSection
                      raceEntries={detail.entries}
                      result={resultQuery.data?.data ?? null}
                      rankedTrifectas={
                        predictionQuery.data?.data.trifectas
                          ? assignPredictionRanks(
                              predictionQuery.data.data.trifectas,
                            )
                          : null
                      }
                    />
                  </>
                )}
              </Tabs.Panel>
              <Tabs.Panel className={styles.sheet} value="paper" pt="md">
                {paperQuery.isPending && !paperQuery.data ? (
                  <Skeleton height={160} />
                ) : paperQuery.isError && !paperQuery.data ? (
                  <FetchError
                    error={paperQuery.error}
                    onRetry={() => void paperQuery.refetch()}
                  />
                ) : (
                  <PaperComparison items={paperQuery.data?.data ?? []} />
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
              evidenceList={evidenceQuery.data?.data.items ?? null}
              loading={evidenceQuery.isPending && evidenceOpened}
              failed={evidenceQuery.isError}
              onRetry={() => {
                void evidenceQuery.refetch();
              }}
            />
          </>
        ) : null}
      </Stack>
    </Container>
    </>
  );
}
