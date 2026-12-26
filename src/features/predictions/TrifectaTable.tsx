import { NativeSelect, Table, Text, TextInput } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
import { BoatBadge } from '../../components/BoatBadge';
import { combinationKey, formatOdds, formatProbability } from '../../lib/formatters';
import {
  filterTrifectaRows,
  sortTrifectaRows,
  type SortDirection,
  type TrifectaRow,
  type TrifectaSortKey,
} from './combinations';
import styles from './TrifectaTable.module.css';

type TrifectaTableProps = {
  rows: TrifectaRow[];
  raceId?: string;
  oddsPending?: boolean;
  oddsUnavailable?: boolean;
  oddsSortLabel?: string;
  oddsColumnHeading?: string;
};

function CombinationDisplay({ combination }: { combination: number[] }) {
  return (
    <span className={styles.combination}>
      {combination.map((boat, index) => (
        <span key={`${combinationKey(combination)}-${index}`}>
          {index > 0 ? '-' : null}
          <BoatBadge entryNumber={boat} />
        </span>
      ))}
      <Text span>{combinationKey(combination)}</Text>
    </span>
  );
}

function oddsLabel(
  odds: number | null,
  oddsPending: boolean,
  oddsUnavailable: boolean,
): string {
  if (oddsPending) {
    return '取得中';
  }
  if (oddsUnavailable) {
    return '—';
  }
  return formatOdds(odds);
}

export function TrifectaTable({
  rows,
  raceId,
  oddsPending = false,
  oddsUnavailable = false,
  oddsSortLabel = '最新倍率で並べ替え',
  oddsColumnHeading = '最新倍率',
}: TrifectaTableProps) {
  const [query, setQuery] = useState('');
  const [firstPlace, setFirstPlace] = useState<number | null>(null);
  const [sortKey, setSortKey] = useState<TrifectaSortKey>('probability');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  useEffect(() => {
    setQuery('');
    setFirstPlace(null);
  }, [raceId]);

  const visibleRows = useMemo(() => {
    const filtered = filterTrifectaRows(rows, query, firstPlace);
    return sortTrifectaRows(filtered, sortKey, sortDirection);
  }, [rows, query, firstPlace, sortKey, sortDirection]);

  function toggleSort(nextKey: TrifectaSortKey) {
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === 'desc' ? 'asc' : 'desc'));
      return;
    }
    setSortKey(nextKey);
    setSortDirection('desc');
  }

  return (
    <>
      <div className={styles.filters}>
        <TextInput
          label="組番を検索"
          placeholder="1-3-2"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        <NativeSelect
          label="1着艇"
          value={firstPlace === null ? '' : String(firstPlace)}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setFirstPlace(value === '' ? null : Number(value));
          }}
          data={[
            { value: '', label: 'すべて' },
            { value: '1', label: '1号艇' },
            { value: '2', label: '2号艇' },
            { value: '3', label: '3号艇' },
            { value: '4', label: '4号艇' },
            { value: '5', label: '5号艇' },
            { value: '6', label: '6号艇' },
          ]}
        />
      </div>
      <Text size="sm" aria-live="polite">
        {visibleRows.length}組を表示
      </Text>
      {visibleRows.length === 0 ? (
        <Text>該当する組番がありません</Text>
      ) : (
        <Table.ScrollContainer minWidth={520} type="native" className={styles.scroll}>
          <Table
            striped
            highlightOnHover
            aria-label="全組番"
            horizontalSpacing="xs"
            verticalSpacing="xs"
            fz="sm"
          >
            <Table.Thead>
              <Table.Tr>
                <Table.Th>予測順位</Table.Th>
                <Table.Th>組番</Table.Th>
                <Table.Th aria-sort={sortKey === 'probability' ? (sortDirection === 'desc' ? 'descending' : 'ascending') : 'none'}>
                  <button
                    type="button"
                    className={styles.sortButton}
                    onClick={() => toggleSort('probability')}
                  >
                    確率で並べ替え
                  </button>
                </Table.Th>
                <Table.Th aria-sort={sortKey === 'odds' ? (sortDirection === 'desc' ? 'descending' : 'ascending') : 'none'}>
                  <div>{oddsColumnHeading}</div>
                  <button
                    type="button"
                    className={styles.sortButton}
                    onClick={() => toggleSort('odds')}
                    disabled={oddsPending}
                  >
                    {oddsSortLabel}
                  </button>
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {visibleRows.map((row) => {
                const key = combinationKey(row.combination);
                return (
                  <Table.Tr key={key} data-combination={key} tabIndex={0}>
                    <Table.Td>{row.rank ?? '—'}</Table.Td>
                    <Table.Td>
                      <CombinationDisplay combination={row.combination} />
                    </Table.Td>
                    <Table.Td>{formatProbability(row.probability)}</Table.Td>
                    <Table.Td>
                      {oddsLabel(row.odds, oddsPending, oddsUnavailable)}
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </>
  );
}
