import { Group, Text } from '@mantine/core';
import { formatConditionFlag } from '../../lib/formatters';
import type { ProvisionalRaceConditions, RaceEntry } from './api';
import { withdrawnBoatNumbers, withdrawnCondition } from './entryDisplay';

type RaceConditionsProps = {
  conditions: ProvisionalRaceConditions | null | undefined;
  entries: RaceEntry[];
};

function withdrawnLabel(entries: RaceEntry[]): string {
  const flag = withdrawnCondition(entries);
  if (flag === null) {
    return '未取得';
  }
  if (flag === false) {
    return 'なし';
  }
  return withdrawnBoatNumbers(entries)
    .map((entryNumber) => `${entryNumber}号艇`)
    .join('、');
}

export function RaceConditions({ conditions, entries }: RaceConditionsProps) {
  const cancelled = conditions?.cancelled;
  const stabilizer = conditions?.stabilizer;
  const entryFixed = conditions?.entry_fixed;

  return (
    <Group gap="lg" aria-label="開催条件">
      <Text>中止 {formatConditionFlag(cancelled)}</Text>
      <Text>欠場 {withdrawnLabel(entries)}</Text>
      <Text>安定板 {formatConditionFlag(stabilizer)}</Text>
      <Text>進入固定 {formatConditionFlag(entryFixed)}</Text>
    </Group>
  );
}
