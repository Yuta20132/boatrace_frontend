import { List, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { BoatBadge } from '../../components/BoatBadge';
import { combinationKey, formatProbability } from '../../lib/formatters';
import { assignPredictionRanks, type CombinationProbability } from './combinations';

type TopCombinationsProps = {
  trifectas: CombinationProbability[];
  allCombinationsTo: string;
};

export function TopCombinations({
  trifectas,
  allCombinationsTo,
}: TopCombinationsProps) {
  const topFive = assignPredictionRanks(trifectas).slice(0, 5);

  if (topFive.length === 0) {
    return <Text>上位組番はまだありません</Text>;
  }

  return (
    <Stack gap="sm">
      <Title order={3}>上位5組</Title>
      <Text size="sm">
        各組の確率を表示しています。上位5組の合計を100%にはしていません。
      </Text>
      <List aria-label="上位5組">
        {topFive.map((item) => (
          <List.Item key={combinationKey(item.combination)}>
            {item.rank}.{' '}
            {item.combination.map((boat, index) => (
              <span key={`${combinationKey(item.combination)}-${index}`}>
                {index > 0 ? '-' : null}
                <BoatBadge entryNumber={boat} />
              </span>
            ))}{' '}
            {combinationKey(item.combination)} {formatProbability(item.probability)}
          </List.Item>
        ))}
      </List>
      <Link to={allCombinationsTo}>全120組を見る</Link>
    </Stack>
  );
}
