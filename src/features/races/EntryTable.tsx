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

type EntryTableProps = {
  entries: RaceEntry[];
  conditions?: RaceConditions | null;
  firstPlaceProbabilities: number[] | null;
};

export function EntryTable({
  entries,
  conditions = null,
  firstPlaceProbabilities,
}: EntryTableProps) {
  const rows = rowsForSixBoats(entries);
  const fastestBoats = fastestExhibitionBoats(rows);
  return (
    <Table.ScrollContainer minWidth={515} type="native" className={styles.scroll}>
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
            <Table.Th className={styles.sticky}>艇番・選手</Table.Th>
            <Table.Th>1着確率</Table.Th>
            <Table.Th>平均ST</Table.Th>
            <Table.Th>展示ST</Table.Th>
            <Table.Th>進入</Table.Th>
            <Table.Th>展示タイム</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row) => {
            const entry = row.entry;
            const probability = firstPlaceProbabilityForBoat(firstPlaceProbabilities, row.entry_number);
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
                <Table.Td className={styles.probability}>
                  {formatProbability(probability)}
                  {probability != null && <div aria-hidden="true"><div style={{ width: `${probability * 100}%` }} /></div>}
                </Table.Td>
                <Table.Td>{formatAverageStartTiming(entry?.average_st)}</Table.Td>
                <Table.Td className={(entry?.exhibition_st ?? 0) < 0 ? styles.flying : undefined}>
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
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
