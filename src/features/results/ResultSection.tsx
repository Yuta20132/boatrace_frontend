import { Stack, Table, Text, Title } from '@mantine/core';
import type { RaceEntry } from '../../api/types';
import { BoatBadge } from '../../components/BoatBadge';
import {
  combinationKey,
  formatExhibitionStartTiming,
  formatMissing,
} from '../../lib/formatters';
import type { RankedCombination } from '../predictions/combinations';
import { RacerName } from '../racers/RacerName';
import type { RaceResult } from './api';
import {
  compareFinishOrder,
  formatRaceTime,
  predictionRankForCombination,
  trifectaCombinationsFromFinish,
} from './resultDisplay';

const betTypeLabels = new Map([
  ['trifecta', '3連単'],
  ['trio', '3連複'],
  ['exacta', '2連単'],
  ['quinella', '2連複'],
  ['quinella_place', '拡連複'],
  ['win', '単勝'],
  ['place', '複勝'],
]);

type ResultSectionProps = {
  raceEntries: readonly RaceEntry[];
  result: RaceResult | null;
  rankedTrifectas: RankedCombination[] | null;
};

export function ResultSection({
  raceEntries,
  result,
  rankedTrifectas,
}: ResultSectionProps) {
  if (!result || result.status === 'pending') {
    return <Text>結果待ち</Text>;
  }
  if (result.status === 'cancelled') {
    return <Text>このレースは中止です。</Text>;
  }

  const entries = [...(result.entries ?? [])].sort(compareFinishOrder);
  const entriesByBoat = new Map(
    raceEntries.map((entry) => [entry.entry_number, entry]),
  );
  const payouts = result.payouts ?? [];
  const refunds = result.refund_entries ?? [];
  const winningCombinations = trifectaCombinationsFromFinish(entries);
  const hasRefunds = refunds.length > 0;

  return (
    <Stack aria-label="確定結果の内容">
      <Title order={3}>確定結果</Title>
      <Text>決まり手 {formatMissing(result.winning_technique)}</Text>
      <Table.ScrollContainer minWidth={520} type="native">
        <Table striped highlightOnHover aria-label="着順">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>着順</Table.Th>
              <Table.Th>艇番</Table.Th>
              <Table.Th>選手名</Table.Th>
              <Table.Th>進入コース</Table.Th>
              <Table.Th>本番ST</Table.Th>
              <Table.Th>レースタイム</Table.Th>
              <Table.Th>状態</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {entries.map((entry) => (
              <Table.Tr key={entry.entry_number}>
                <Table.Td>
                  {entry.finish_order == null ? '—' : `${entry.finish_order}着`}
                </Table.Td>
                <Table.Td>
                  <BoatBadge entryNumber={entry.entry_number} />
                </Table.Td>
                <Table.Td>
                  <RacerName entry={entriesByBoat.get(entry.entry_number)} showNumber />
                </Table.Td>
                <Table.Td>{formatMissing(entry.course)}</Table.Td>
                <Table.Td>
                  {formatExhibitionStartTiming(entry.start_timing)}
                </Table.Td>
                <Table.Td>{formatRaceTime(entry.race_time_sec)}</Table.Td>
                <Table.Td>{formatMissing(entry.status_code)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      <Stack gap={4} aria-label="的中組番">
        <Title order={4}>的中組番</Title>
        {winningCombinations.length === 0 ? (
          <Text>的中組番を判定できません</Text>
        ) : (
          winningCombinations.map((combination) => {
            const rank = predictionRankForCombination(
              rankedTrifectas,
              combination,
            );
            return (
              <Text key={combinationKey(combination)}>
                {combinationKey(combination)}
                {'　'}
                予測順位 {rank === null ? '順位未確認' : rank}
              </Text>
            );
          })
        )}
      </Stack>
      <Stack gap={4} aria-label="払戻">
        <Title order={4}>払戻</Title>
        {payouts.length === 0 ? (
          <Text>払戻はありません</Text>
        ) : (
          payouts.map((payout) => (
            <Text key={`${payout.bet_type}-${payout.combination}`}>
              {betTypeLabels.get(payout.bet_type) ?? payout.bet_type}{' '}
              {payout.combination} {payout.payout_yen}円
            </Text>
          ))
        )}
      </Stack>
      <Stack gap={4} aria-label="返還">
        <Title order={4}>返還</Title>
        {hasRefunds ? (
          <Text>
            {refunds.map((entryNumber) => `${entryNumber}号艇`).join('、')}
            を返還
          </Text>
        ) : (
          <Text>返還なし</Text>
        )}
      </Stack>
    </Stack>
  );
}
