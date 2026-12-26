import { Alert, Stack, Table, Text, Title } from '@mantine/core';
import { formatProbability } from '../../lib/formatters';
import type { PaperPrediction } from './api';
import {
  paperActionLabel,
  paperFamilyLabel,
  paperStrategyLabel,
} from './labels';

type PaperComparisonProps = {
  items: PaperPrediction[];
};

export function PaperComparison({ items }: PaperComparisonProps) {
  if (items.length === 0) {
    return (
      <Alert aria-label="仮想購入">
        公開済みの仮想購入はありません。予測待ち、または公開前です。
      </Alert>
    );
  }

  return (
    <Stack aria-label="仮想購入">
      {items.map((item) => (
        <Stack key={`${item.family}-${item.prediction.prediction_id}`} gap="sm">
          <Title order={3}>{paperFamilyLabel(item.family)}</Title>
          <Text>
            最多票 {item.decision.ticket ?? '同票'}（{item.decision.votes}票）
          </Text>
          <Table aria-label={`${paperFamilyLabel(item.family)}の判定`}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>戦略</Table.Th>
                <Table.Th>判定</Table.Th>
                <Table.Th>仮想購入額</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {Object.entries(item.decision.decisions).map(([strategy, action]) => (
                <Table.Tr key={strategy}>
                  <Table.Td>{paperStrategyLabel(strategy)}</Table.Td>
                  <Table.Td>{paperActionLabel(action)}</Table.Td>
                  <Table.Td>
                    {item.stakes_yen[strategy as keyof typeof item.stakes_yen] ?? 0}円
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Table aria-label={`${paperFamilyLabel(item.family)}の上位組番`}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>組番</Table.Th>
                <Table.Th>確率</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {item.prediction.trifectas.map((trifecta) => (
                <Table.Tr key={trifecta.combination.join('-')}>
                  <Table.Td>{trifecta.combination.join('-')}</Table.Td>
                  <Table.Td>{formatProbability(trifecta.probability)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          {item.analysis.status === 'ready' || item.analysis.status === 'fallback' ? (
            <Text>{item.analysis.payload?.summary ?? '解説はありません'}</Text>
          ) : (
            <Text>解説待ち</Text>
          )}
        </Stack>
      ))}
    </Stack>
  );
}
