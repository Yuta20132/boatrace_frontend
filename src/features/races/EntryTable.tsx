import type { PredictionDetail, RaceWeather } from '../../api/types';
import {
  ForecastCells,
  ForecastSummary,
  WaterControl,
  WaterCells,
  conditions as waterOptions,
} from './ForecastDetails';
import { useState } from 'react';
import { HistoryCells, HistoryControls, HistoryHeaders } from './EntryHistory';
import { ComparisonCells, ComparisonHeaders, ComparisonNote } from './EntryComparison';
import { columnsFor, formatEntryCell } from './entryColumns';
import { Table, Text } from '@mantine/core';
import { RacerName } from '../racers/RacerName';
import { BoatBadge } from '../../components/BoatBadge';
import {
  formatAverageStartTiming,
  formatExhibitionStartTiming,
  formatExhibitionTime,
  formatMissing,
  formatProbability,
} from '../../lib/formatters';
import type { RaceConditions, RaceEntry } from './api';
import {
  fastestExhibitionBoats,
  firstPlaceProbabilityForBoat,
  isWithdrawn,
  rowsForSixBoats,
} from './entryDisplay';
import styles from './EntryTable.module.css';

const views = [
  '概要',
  '選手',
  '成績',
  '機力',
  '枠別勝率',
  '今節成績',
  '決まり手',
  '直前',
  '独自展示',
  '機力評価',
  '展開',
  '近況・ST',
  'AI予測',
  '水面別',
] as const;

type EntryTableProps = {
  prediction?: PredictionDetail;
  weather?: RaceWeather | null;
  entries: RaceEntry[];
  conditions?: RaceConditions | null;
  firstPlaceProbabilities: number[] | null;
};

export function EntryTable({
  entries,
  prediction,
  weather,
  conditions = null,
  firstPlaceProbabilities,
}: EntryTableProps) {
  const [view, setView] = useState<(typeof views)[number]>('概要');
  const [water, setWater] = useState('');
  const wind = weather?.relative_wind_direction;
  const condition = water || (wind && Object.hasOwn(waterOptions, wind) ? wind : '向かい風');
  const [frame, setFrame] = useState('current');
  const [limit, setLimit] = useState(10);
  const [standing, setStanding] = useState(false);
  const current = view === '今節成績' && standing ? '節間順位' : view;
  const { history, columns, comparison } =
    current === '枠別勝率' || current === '今節成績' || current === '決まり手'
      ? ({ history: current, columns: null, comparison: null } as const)
      : current === '独自展示' ||
          current === '機力評価' ||
          current === '節間順位' ||
          current === '展開' ||
          current === '近況・ST'
        ? ({ history: null, columns: null, comparison: current } as const)
        : {
            history: null,
            columns: current === 'AI予測' || current === '水面別' ? null : columnsFor(current),
            comparison: null,
          };
  const groups = columns?.[0].group ? [columns[0].group, columns[3].group] : null;
  const rows = rowsForSixBoats(entries);
  const fastestBoats = fastestExhibitionBoats(rows);
  return (
    <>
      <div className={styles.views} role="group" aria-label="比較項目">
        {views.map((label) => (
          <button
            key={label}
            className={label === 'AI予測' || label === '水面別' ? styles.wide : undefined}
            type="button"
            aria-pressed={view === label}
            onClick={() => {
              if (view !== label) setFrame(label === '決まり手' ? 'all' : 'current');
              if (label !== view) setStanding(false);
              setView(label);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {view === '今節成績' && (
        <div
          className={styles.views}
          role="group"
          aria-label="今節の表示"
          style={{ gridTemplateColumns: '1fr 1fr' }}
        >
          <button type="button" aria-pressed={!standing} onClick={() => setStanding(false)}>
            着順履歴
          </button>
          <button type="button" aria-pressed={standing} onClick={() => setStanding(true)}>
            得点率・前検順位
          </button>
        </div>
      )}
      {view === 'AI予測' && (
        <ForecastSummary
          prediction={prediction}
          inside={entries.find((e) => e.entry_number === 1)}
        />
      )}
      {view === '水面別' && (
        <WaterControl value={condition} onChange={setWater} weather={weather} />
      )}
      {comparison && <ComparisonNote view={comparison} limit={limit} onLimit={setLimit} />}
      {history && <HistoryControls view={history} frame={frame} onFrame={setFrame} />}
      <Table.ScrollContainer
        key={current + frame}
        minWidth={
          comparison
            ? 620
            : history === '決まり手'
              ? 690
              : history || columns?.length === 6
                ? 560
                : 515
        }
        type="native"
        className={styles.scroll}
      >
        <Table
          striped
          highlightOnHover
          aria-label="出走表"
          horizontalSpacing="xs"
          verticalSpacing="xs"
          fz="sm"
        >
          <Table.Thead>
            <Table.Tr>
              <Table.Th rowSpan={groups ? 2 : 1} className={styles.sticky}>
                艇番・選手
              </Table.Th>
              {view === 'AI予測' || view === '水面別' ? (
                (view === 'AI予測'
                  ? ['1着', '2着', '3着', '2連対', '3連対', '1着差']
                  : ['完走数', '1着率', '2着率', '3着率', '2連率', '3連率']
                ).map((title) => <Table.Th key={title}>{title}</Table.Th>)
              ) : comparison ? (
                <ComparisonHeaders view={comparison} entries={entries} />
              ) : history ? (
                <HistoryHeaders view={history} />
              ) : groups ? (
                groups.map((group) => (
                  <Table.Th key={group} scope="colgroup" colSpan={3} className={styles.group}>
                    {group}
                  </Table.Th>
                ))
              ) : columns ? (
                columns.map(({ field, label }) => <Table.Th key={field}>{label}</Table.Th>)
              ) : (
                <>
                  <Table.Th>1着確率</Table.Th>
                  <Table.Th>平均ST</Table.Th>
                  <Table.Th>展示ST</Table.Th>
                  <Table.Th>進入</Table.Th>
                  <Table.Th>展示タイム</Table.Th>
                </>
              )}
            </Table.Tr>
            {groups && (
              <Table.Tr>
                {columns?.map(({ field, label }, index) => (
                  <Table.Th
                    key={field}
                    scope="col"
                    className={index === 3 ? styles.divider : undefined}
                  >
                    {label}
                  </Table.Th>
                ))}
              </Table.Tr>
            )}
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => {
              const entry = row.entry;
              const probability = firstPlaceProbabilityForBoat(
                firstPlaceProbabilities,
                row.entry_number,
              );
              const withdrawn = isWithdrawn(row.entry_number, conditions);
              const unpublished = entry === null;
              const fastest = fastestBoats.has(row.entry_number);

              return (
                <Table.Tr key={row.entry_number}>
                  <Table.Td className={styles.sticky}>
                    <BoatBadge entryNumber={row.entry_number} />{' '}
                    <Text span>
                      <RacerName entry={entry} showNumber />
                    </Text>
                    {(entry?.rank_label || entry?.branch_label) && (
                      <div className={styles.profile}>
                        {entry.rank_label && <b>{entry.rank_label}</b>}
                        {entry.branch_label}
                      </div>
                    )}
                    {withdrawn ? (
                      <Text span className={styles.withdrawn}>
                        {' '}
                        欠場
                      </Text>
                    ) : null}
                    {unpublished ? (
                      <Text span className={styles.unpublished}>
                        {' '}
                        未掲載
                      </Text>
                    ) : null}
                  </Table.Td>
                  {view === 'AI予測' ? (
                    <ForecastCells prediction={prediction} boat={row.entry_number} />
                  ) : view === '水面別' ? (
                    <WaterCells condition={condition} entry={entry} />
                  ) : comparison ? (
                    <ComparisonCells
                      view={comparison}
                      entry={entry}
                      entries={entries}
                      limit={limit}
                    />
                  ) : history ? (
                    <HistoryCells entry={entry} view={history} frame={frame} />
                  ) : columns ? (
                    columns.map((column, index) => (
                      <Table.Td
                        key={column.field}
                        className={index === 3 && column.group ? styles.divider : undefined}
                      >
                        {formatEntryCell(entry, column)}
                        {column.unit === '%' && entry?.[column.field] != null && (
                          <div aria-hidden="true" className={styles.rate}>
                            <div style={{ width: `${entry[column.field]}%` }} />
                          </div>
                        )}
                      </Table.Td>
                    ))
                  ) : (
                    <>
                      <Table.Td className={styles.probability}>
                        {formatProbability(probability)}
                        {probability != null && (
                          <div aria-hidden="true">
                            <div style={{ width: `${probability * 100}%` }} />
                          </div>
                        )}
                      </Table.Td>
                      <Table.Td>{formatAverageStartTiming(entry?.average_st)}</Table.Td>
                      <Table.Td
                        className={(entry?.exhibition_st ?? 0) < 0 ? styles.flying : undefined}
                      >
                        {formatExhibitionStartTiming(entry?.exhibition_st)}
                      </Table.Td>
                      <Table.Td>{formatMissing(entry?.exhibition_course)}</Table.Td>
                      <Table.Td className={fastest ? styles.fastest : undefined}>
                        {formatExhibitionTime(entry?.exhibition_time_sec)}
                        {fastest ? (
                          <Text span className={styles.fastestLabel}>
                            最速
                          </Text>
                        ) : null}
                      </Table.Td>
                    </>
                  )}
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </>
  );
}
