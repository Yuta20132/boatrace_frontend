import { Stack, Table, Text, Title } from '@mantine/core';
import { BoatBadge } from '../../components/BoatBadge';
import {
  combinationKey,
  formatExhibitionStartTiming,
  formatMissing,
} from '../../lib/formatters';
import type { RankedCombination } from '../predictions/combinations';
import type { RaceResult } from './api';
import {
  predictionRankForCombination,
  trifectaCombinationsFromFinish,
} from './resultDisplay';

type ResultSectionProps = {
  result: RaceResult | null;
  rankedTrifectas: RankedCombination[] | null;
};

export function ResultSection({
  result,
  rankedTrifectas,
}: ResultSectionProps) {
  if (!result || result.status === 'pending') {
    return <Text>結果待ち</Text>;
  }

  const winningCombinations = trifectaCombinationsFromFinish(result.entries);
  const hasRefunds = result.refund_entries.length > 0;

  return (
    <Stack aria-label="確定結果の内容">
      <Title order={3}>確定結果</Title>
      <Text size="sm" c="dimmed">
        結果の status、entries、payouts、refund_entries
        はフロント側の提案です。着順・本番ST・決まり手・払戻の項目名は仮置きであり、API契約ではありません。
      </Text>
      <Table aria-label="着順">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>着順</Table.Th>
            <Table.Th>艇番</Table.Th>
            <Table.Th>本番ST</Table.Th>
            <Table.Th>決まり手</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {result.entries.map((entry) => (
            <Table.Tr key={entry.entry_number}>
              <Table.Td>
                {entry.finish_place_provisional === null
                  ? '—'
                  : `${entry.finish_place_provisional}着`}
              </Table.Td>
              <Table.Td>
                <BoatBadge entryNumber={entry.entry_number} />
              </Table.Td>
              <Table.Td>
                {formatExhibitionStartTiming(entry.race_st_provisional)}
              </Table.Td>
              <Table.Td>{formatMissing(entry.winning_move_provisional)}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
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
        {result.payouts.length === 0 ? (
          <Text>払戻はありません</Text>
        ) : (
          result.payouts.map((payout) => (
            <Text key={combinationKey(payout.combination_provisional)}>
              {combinationKey(payout.combination_provisional)}{' '}
              {payout.amount_provisional === null
                ? '—'
                : `${payout.amount_provisional}円`}
            </Text>
          ))
        )}
      </Stack>
      <Stack gap={4} aria-label="返還">
        <Title order={4}>返還</Title>
        {hasRefunds ? (
          <Text>
            {result.refund_entries
              .map((entryNumber) => `${entryNumber}号艇`)
              .join('、')}
            を返還
          </Text>
        ) : (
          <Text>返還なし</Text>
        )}
      </Stack>
    </Stack>
  );
}
