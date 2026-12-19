import { Text } from '@mantine/core';

type ResultSectionProps = {
  status: string | null;
};

export function ResultSection({ status }: ResultSectionProps) {
  if (!status || status === 'pending') {
    return <Text>結果待ち</Text>;
  }

  return <Text>確定結果</Text>;
}
