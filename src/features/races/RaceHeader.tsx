import { Group, Stack, Text, Title } from '@mantine/core';
import { formatJapanTime } from '../../lib/datetime';
import { Timestamp } from '../../components/Timestamp';

type RaceHeaderProps = {
  stadiumName: string;
  raceNumber: number;
  closingAtUtc: string;
  raceStatus: string;
  asOf: string | null;
  updatedAtUtc: string | null;
};

export function RaceHeader({
  stadiumName,
  raceNumber,
  closingAtUtc,
  raceStatus,
  asOf,
  updatedAtUtc,
}: RaceHeaderProps) {
  return (
    <Stack gap={4}>
      <Title order={2}>
        {stadiumName} {raceNumber}R
      </Title>
      <Group>
        <Text>締切 {formatJapanTime(closingAtUtc)}</Text>
        <Text>{raceStatus}</Text>
        <Text>{asOf ? '過去' : '最新'}</Text>
      </Group>
      {asOf ? <Timestamp label="参照時刻" value={asOf} /> : null}
      <Timestamp label="更新時刻" value={updatedAtUtc} />
    </Stack>
  );
}
