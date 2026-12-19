import { Text } from '@mantine/core';
import { formatJapanDateTime } from '../lib/datetime';

type TimestampProps = {
  value: string | null | undefined;
  label?: string;
};

export function Timestamp({ value, label }: TimestampProps) {
  return (
    <Text size="sm" c="dimmed">
      {label ? `${label}: ` : null}
      {formatJapanDateTime(value)}
    </Text>
  );
}
