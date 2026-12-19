import { List, Text } from '@mantine/core';
import { combinationKey, formatProbability } from '../../lib/formatters';

type TopCombinationsProps = {
  trifectas: { combination: number[]; probability: number }[];
};

export function TopCombinations({ trifectas }: TopCombinationsProps) {
  if (trifectas.length === 0) {
    return <Text>上位組番はまだありません</Text>;
  }

  return (
    <List>
      {trifectas.slice(0, 5).map((item) => (
        <List.Item key={combinationKey(item.combination)}>
          {combinationKey(item.combination)} {formatProbability(item.probability)}
        </List.Item>
      ))}
    </List>
  );
}
