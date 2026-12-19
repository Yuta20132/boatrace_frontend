import { Table, Text } from '@mantine/core';
import { Link, useSearchParams } from 'react-router';
import { formatJapanDate } from '../../lib/datetime';
import type { ProvisionalRacerRace } from './api';

type RacerRaceListProps = {
  races: ProvisionalRacerRace[];
};

export function RacerRaceList({ races }: RacerRaceListProps) {
  const [searchParams] = useSearchParams();
  const scenario = searchParams.get('scenario');

  if (races.length === 0) {
    return <Text>出走したレースはありません</Text>;
  }

  return (
    <Table striped highlightOnHover aria-label="出走したレース">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>開催日</Table.Th>
          <Table.Th>場</Table.Th>
          <Table.Th>R</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {races.map((race) => {
          const params = new URLSearchParams({ tab: 'overview' });
          if (scenario) {
            params.set('scenario', scenario);
          }
          return (
            <Table.Tr key={`${race.meeting_date_provisional}-${race.race_id}`}>
              <Table.Td>{formatJapanDate(race.meeting_date_provisional)}</Table.Td>
              <Table.Td>{race.stadium_name}</Table.Td>
              <Table.Td>
                <Link to={`/races/${race.race_id}?${params.toString()}`}>
                  {race.race_number}R
                </Link>
              </Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
  );
}
