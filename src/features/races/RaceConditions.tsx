import { Group, Text } from '@mantine/core';
import { formatConditionFlag } from '../../lib/formatters';
import type { RaceConditions as RaceConditionsData } from './api';

type RaceConditionsView = Partial<RaceConditionsData>;

type RaceConditionsProps = {
  conditions: RaceConditionsView | null | undefined;
};

function withdrawnLabel(conditions: RaceConditionsView | null | undefined): string {
  if (!conditions || conditions.withdrawn_entries === undefined) {
    return '未取得';
  }
  if (conditions.withdrawn_entries.length === 0) {
    return 'なし';
  }
  return [...conditions.withdrawn_entries]
    .sort((left, right) => left - right)
    .map((entryNumber) => `${entryNumber}号艇`)
    .join('、');
}

export function RaceConditions({ conditions }: RaceConditionsProps) {
  return (
    <Group gap="lg" aria-label="開催条件">
      <Text data-active={Boolean(conditions?.is_cancelled)}>中止 {formatConditionFlag(conditions?.is_cancelled)}</Text>
      <Text data-active={Boolean(conditions?.withdrawn_entries?.length)}>欠場 {withdrawnLabel(conditions)}</Text>
      <Text data-active={Boolean(conditions?.has_stabilizer)}>安定板 {formatConditionFlag(conditions?.has_stabilizer)}</Text>
      <Text data-active={Boolean(conditions?.is_fixed_entry)}>進入固定 {formatConditionFlag(conditions?.is_fixed_entry)}</Text>
    </Group>
  );
}
