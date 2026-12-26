import { Group, Stack, Text, Title } from '@mantine/core';
import { formatJapanDate, formatJapanTime } from '../../lib/datetime';
import { Timestamp } from '../../components/Timestamp';

type RaceHeaderProps = {
  stadiumName: string;
  raceNumber: number;
  raceDate: string;
  closingAtUtc: string;
  raceStatus: string;
  asOf: string | null;
  updatedAtUtc: string | null;
};

export function RaceHeader({
  stadiumName,
  raceNumber,
  raceDate,
  closingAtUtc,
  raceStatus,
  asOf,
  updatedAtUtc,
}: RaceHeaderProps) {
  return (
    <Group justify="space-between" gap="xs">
      <Group gap="sm">
        <Title order={1} size="h2">{stadiumName} {raceNumber}R</Title>
        <Text fw={700}>締切 {formatJapanTime(closingAtUtc)}</Text>
        <Text>{raceStatus}</Text>
        <Text size="sm" fw={700} c={asOf ? "yellow.3" : "cyan.2"}>{asOf ? '過去' : '最新'}</Text>
      </Group>
      <Stack gap={0}>
        <Text size="sm">{formatJapanDate(raceDate)} 開催</Text>
        {asOf ? <Timestamp label="参照時刻" value={asOf} /> : null}
        <Timestamp label="更新時刻" value={updatedAtUtc} />
      </Stack>
    </Group>
  );
}
