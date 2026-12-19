import { Table, Text } from '@mantine/core';
import { Link } from 'react-router';
import { formatJapanTime } from '../../lib/datetime';
import type { RaceSummary } from './api';

type RaceListProps = {
  races: RaceSummary[];
};

export function RaceList({ races }: RaceListProps) {
  if (races.length === 0) {
    return <Text>この日は開催がありません</Text>;
  }

  return (
    <Table striped highlightOnHover>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>場</Table.Th>
          <Table.Th>R</Table.Th>
          <Table.Th>締切</Table.Th>
          <Table.Th>開催状態</Table.Th>
          <Table.Th>予測状態</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {races.map((race) => (
          <Table.Tr key={race.race_id}>
            <Table.Td>{race.stadium_name}</Table.Td>
            <Table.Td>
              <Link to={`/races/${race.race_id}?tab=overview`}>
                {race.race_number}R
              </Link>
            </Table.Td>
            <Table.Td>{formatJapanTime(race.closing_at_utc)}</Table.Td>
            <Table.Td>{race.race_status}</Table.Td>
            <Table.Td>{race.prediction_status}</Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
