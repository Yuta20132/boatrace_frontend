import { Table, Text } from '@mantine/core';
import { BoatBadge } from '../../components/BoatBadge';
import {
  formatExhibitionStartTiming,
  formatExhibitionTime,
  formatMissing,
  formatProbability,
} from '../../lib/formatters';
import type { RaceEntry } from './api';

type EntryTableProps = {
  entries: RaceEntry[];
  firstPlaceProbabilities: number[] | null;
};

export function EntryTable({
  entries,
  firstPlaceProbabilities,
}: EntryTableProps) {
  return (
    <Table striped>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>艇番・選手</Table.Th>
          <Table.Th>平均ST</Table.Th>
          <Table.Th>展示ST</Table.Th>
          <Table.Th>進入</Table.Th>
          <Table.Th>展示タイム</Table.Th>
          <Table.Th>1着確率</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {entries.map((entry) => (
          <Table.Tr key={entry.entry_number}>
            <Table.Td>
              <BoatBadge entryNumber={entry.entry_number} />{' '}
              <Text span>
                {entry.racer_name} ({entry.racer_number})
              </Text>
            </Table.Td>
            <Table.Td>{formatMissing(entry.average_st)}</Table.Td>
            <Table.Td>{formatExhibitionStartTiming(entry.exhibition_st)}</Table.Td>
            <Table.Td>{formatMissing(entry.exhibition_course)}</Table.Td>
            <Table.Td>{formatExhibitionTime(entry.exhibition_time_sec)}</Table.Td>
            <Table.Td>
              {formatProbability(
                firstPlaceProbabilities?.[entry.entry_number - 1] ?? null,
              )}
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
