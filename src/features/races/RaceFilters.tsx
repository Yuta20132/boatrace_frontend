import { Button, Group, Select, Stack, Text } from '@mantine/core';
import { Timestamp } from '../../components/Timestamp';
import { formatJapanDate, shiftJapanDate, todayInJapan } from '../../lib/datetime';
import type { Stadium } from './api';

type RaceFiltersProps = {
  date: string;
  stadium: number | null;
  stadiumName: string;
  stadiums: Stadium[];
  updatedAtUtc: string | null;
  onDateChange: (date: string) => void;
  onStadiumChange: (stadium: number | null) => void;
  onReload: () => void;
};

export function RaceFilters({
  date,
  stadium,
  stadiumName,
  stadiums,
  updatedAtUtc,
  onDateChange,
  onStadiumChange,
  onReload,
}: RaceFiltersProps) {
  return (
    <Stack gap="sm">
      <Group align="center" justify="space-between" wrap="wrap">
        <Group gap="md" wrap="wrap">
          <Text>日付 {formatJapanDate(date)}</Text>
          <Text>場 {stadiumName}</Text>
          <Timestamp label="更新時刻" value={updatedAtUtc} />
        </Group>
        <Button onClick={onReload}>再読み込み</Button>
      </Group>
      <Group align="end" wrap="wrap">
        <Button variant="default" onClick={() => onDateChange(shiftJapanDate(date, -1))}>
          前日
        </Button>
        <Button variant="default" onClick={() => onDateChange(todayInJapan())}>
          今日
        </Button>
        <Button variant="default" onClick={() => onDateChange(shiftJapanDate(date, 1))}>
          翌日
        </Button>
        <Select
          label="場"
          value={stadium === null ? 'all' : String(stadium)}
          data={[
            { value: 'all', label: '全場' },
            ...stadiums.map((item) => ({
              value: String(item.stadium_number),
              label: item.stadium_name,
            })),
          ]}
          onChange={(value) => {
            if (!value || value === 'all') {
              onStadiumChange(null);
              return;
            }
            onStadiumChange(Number(value));
          }}
        />
      </Group>
    </Stack>
  );
}
