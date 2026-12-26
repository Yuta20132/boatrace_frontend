import { Button, Group, Select, Title } from '@mantine/core';
import {
  IconCalendarEvent, IconChevronLeft, IconChevronRight, IconMapPin, IconRefresh,
} from '@tabler/icons-react';
import styles from './Schedule.module.css';
import { formatJapanDate, formatJapanDateTime, shiftJapanDate, todayInJapan } from '../../lib/datetime';
import type { Stadium } from './api';

type RaceFiltersProps = {
  date: string;
  stadium: number | null;
  stadiumName: string;
  stadiums: Stadium[];
  updatedAtUtc: string | null;
  onDateChange: (date: string) => void;
  onStadiumChange: (stadium: number | null) => void;
  refreshing?: boolean;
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
  refreshing,
  onReload,
}: RaceFiltersProps) {
  return (
    <section className={styles.panel}>
      <div className={styles.banner}>
        <Title order={1}>開催一覧</Title>
        <Group gap="md" className={styles.context}>
          <span><IconCalendarEvent size={19} />日付 {formatJapanDate(date)}</span>
          <span><IconMapPin size={19} />場 {stadiumName}</span>
        </Group>
      </div>
      <div className={styles.toolbar}>
        <Button.Group className={styles.days}>
          <Button variant="default" leftSection={<IconChevronLeft size={16} />}
            onClick={() => onDateChange(shiftJapanDate(date, -1))}>
            前日
          </Button>
          <Button variant="default" onClick={() => onDateChange(todayInJapan())}>
            今日
          </Button>
          <Button variant="default" rightSection={<IconChevronRight size={16} />}
            onClick={() => onDateChange(shiftJapanDate(date, 1))}>
            翌日
          </Button>
        </Button.Group>
        <Select
          className={styles.venue}
          aria-label="場"
          leftSection={<IconMapPin size={17} />}
          allowDeselect={false}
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
        <span className={styles.updated}>更新時刻 {formatJapanDateTime(updatedAtUtc)}</span>
        <Button loading={refreshing} onClick={onReload} leftSection={<IconRefresh size={17} />}>
          再読み込み
        </Button>
      </div>
    </section>
  );
}
