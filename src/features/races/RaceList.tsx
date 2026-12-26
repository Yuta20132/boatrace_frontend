import { Table, Text } from '@mantine/core';
import { Link, useSearchParams } from 'react-router';
import { rememberListScroll } from '../../lib/listNavigation';
import { formatJapanTime } from '../../lib/datetime';
import type { RaceSummary, Stadium } from './api';
import {
  predictionStatusLabel,
  raceStatusLabel,
  sortRacesForList,
  stadiumNameFor,
} from './listDisplay';

type RaceListProps = {
  races: RaceSummary[];
  stadiums: Stadium[];
  listDate: string;
  listStadium: string;
};

export function RaceList({
  races,
  stadiums,
  listDate,
  listStadium,
}: RaceListProps) {
  const [searchParams] = useSearchParams();
  const scenario = searchParams.get('scenario');
  const sorted = sortRacesForList(races);

  if (sorted.length === 0) {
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
        {sorted.map((race) => {
          const params = new URLSearchParams({
            tab: 'overview',
            date: listDate,
            stadium: listStadium,
          });
          if (scenario) {
            params.set('scenario', scenario);
          }
          return (
            <Table.Tr key={race.race_id} tabIndex={0}>
              <Table.Td>
                {stadiumNameFor(race.stadium_number, stadiums)}
              </Table.Td>
              <Table.Td>
                <Link
                  to={`/races/${race.race_id}?${params.toString()}`}
                  onClick={() => {
                    rememberListScroll(
                      `${listDate}:${listStadium}`,
                      window.scrollY,
                    );
                  }}
                >
                  {race.race_number}R
                </Link>
              </Table.Td>
              <Table.Td>{formatJapanTime(race.closed_at_utc)}</Table.Td>
              <Table.Td>{raceStatusLabel(race)}</Table.Td>
              <Table.Td>{predictionStatusLabel(race.prediction_status)}</Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
  );
}
