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
import type { RaceConditions, RaceEntry } from './api';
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
            const withdrawn = isWithdrawn(row.entry_number, conditions);
            const unpublished = entry === null;
            const fastest = fastestBoats.has(row.entry_number);
            const racerName = entry?.racer_name ?? null;
            const racerNumber = entry?.racer_number ?? null;

            return (
              <Table.Tr key={row.entry_number}>
                <Table.Td className={styles.sticky}>
                  <BoatBadge entryNumber={row.entry_number} />{' '}
                  {entry && racerName ? (
                    <Text span>
                      {racerNumber ? (
                        <Link to={racerPageTo(racerNumber, scenario)}>
                          {racerName}
                        </Link>
                      ) : (
                        racerName
                      )}
                      {racerNumber ? (
                        <>
                          {' ('}
                          <Link to={racerPageTo(racerNumber, scenario)}>
                            {racerNumber}
                          </Link>
                          {')'}
                        </>
                      ) : null}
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
