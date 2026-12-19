import { Table, Text } from '@mantine/core';
import { Link, useSearchParams } from 'react-router';
import { BoatBadge } from '../../components/BoatBadge';
import {
  formatAverageStartTiming,
  formatExhibitionStartTiming,
  formatExhibitionTime,
  formatMissing,
  formatProbability,
} from '../../lib/formatters';
import type { RaceEntry } from './api';
import {
  fastestExhibitionBoats,
  firstPlaceProbabilityForBoat,
  isWithdrawn,
  rowsForSixBoats,
} from './entryDisplay';
import styles from './EntryTable.module.css';

function racerPageTo(racerNumber: string, scenario: string | null): string {
  const params = new URLSearchParams();
  if (scenario) {
    params.set('scenario', scenario);
  }
  const query = params.toString();
  return query ? `/racers/${racerNumber}?${query}` : `/racers/${racerNumber}`;
}

type EntryTableProps = {
  entries: RaceEntry[];
  firstPlaceProbabilities: number[] | null;
};

export function EntryTable({
  entries,
  firstPlaceProbabilities,
}: EntryTableProps) {
  const rows = rowsForSixBoats(entries);
  const fastestBoats = fastestExhibitionBoats(rows);
  const [searchParams] = useSearchParams();
  const scenario = searchParams.get('scenario');

  return (
    <Table.ScrollContainer minWidth={640} type="native" className={styles.scroll}>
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
            <Table.Th>平均ST</Table.Th>
            <Table.Th>展示ST</Table.Th>
            <Table.Th>進入</Table.Th>
            <Table.Th>展示タイム</Table.Th>
            <Table.Th>1着確率</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row) => {
            const entry = row.entry;
            const withdrawn = isWithdrawn(entry);
            const unpublished = entry === null;
            const fastest = fastestBoats.has(row.entry_number);

            return (
              <Table.Tr key={row.entry_number}>
                <Table.Td className={styles.sticky}>
                  <BoatBadge entryNumber={row.entry_number} />{' '}
                  {entry ? (
                    <Text span>
                      <Link to={racerPageTo(entry.racer_number, scenario)}>
                        {entry.racer_name}
                      </Link>
                      {' ('}
                      <Link to={racerPageTo(entry.racer_number, scenario)}>
                        {entry.racer_number}
                      </Link>
                      {')'}
                    </Text>
                  ) : (
                    <Text span>—</Text>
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
                <Table.Td>{formatAverageStartTiming(entry?.average_st)}</Table.Td>
                <Table.Td>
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
                <Table.Td>
                  {formatProbability(
                    firstPlaceProbabilityForBoat(
                      firstPlaceProbabilities,
                      row.entry_number,
                    ),
                  )}
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
