import { Button, Group, Select } from '@mantine/core';
import { shiftJapanDate } from '../../lib/datetime';
import type { Stadium } from './api';

type RaceFiltersProps = {
  date: string;
  stadium: number | null;
  stadiums: Stadium[];
  onDateChange: (date: string) => void;
  onStadiumChange: (stadium: number | null) => void;
  onReload: () => void;
};

export function RaceFilters({
  date,
  stadium,
  stadiums,
  onDateChange,
  onStadiumChange,
  onReload,
}: RaceFiltersProps) {
  return (
    <Group align="end">
      <Button variant="default" onClick={() => onDateChange(shiftJapanDate(date, -1))}>
        前日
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
            label: item.name,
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
      <Button onClick={onReload}>再読み込み</Button>
    </Group>
  );
}
