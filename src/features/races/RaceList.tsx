import { IconChevronRight, IconCircleCheck, IconClock } from '@tabler/icons-react';
import styles from './Schedule.module.css';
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
    return <Text className={styles.panel} p="xl" ta="center">この日は開催がありません</Text>;
  }

  return (
    <div className={styles.panel}>
      <Table className={styles.table} aria-label="レース一覧">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>レース</Table.Th>
            <Table.Th>締切</Table.Th>
            <Table.Th>開催状態</Table.Th>
            <Table.Th>予測状態</Table.Th>
            <Table.Th aria-label="詳細" />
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
            const status = raceStatusLabel(race);
            return (
              <Table.Tr key={race.race_id}>
                <Table.Td>
                  <span className={styles.name}>{stadiumNameFor(race.stadium_number, stadiums)}</span>
                  <Link
                    className={styles.link}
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
                <Table.Td>
                  <span className={styles.time}><IconClock size={17} />{formatJapanTime(race.closed_at_utc)}</span>
                </Table.Td>
                <Table.Td><span className={styles.status} data-status={status}>{status}</span></Table.Td>
                <Table.Td>
                  <span className={styles.prediction} data-status={race.prediction_status}>
                    {race.prediction_status === 'ready' && <IconCircleCheck size={17} />}
                    {predictionStatusLabel(race.prediction_status)}
                  </span>
                </Table.Td>
                <Table.Td><IconChevronRight size={19} color="#8496b0" /></Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </div>
  );
}
