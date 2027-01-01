import { Button, Select, Title } from '@mantine/core';
import {
  IconCalendarEvent, IconChevronLeft, IconChevronRight, IconMapPin, IconRefresh, IconLayoutGrid, IconClock,
} from '@tabler/icons-react';
import styles from './Schedule.module.css';
import { formatJapanDate, formatJapanTime, shiftJapanDate, todayInJapan } from '../../lib/datetime';
import { sortRacesForList } from './listDisplay';
import type { RaceSummary, Stadium } from './api';

type RaceFiltersProps = {
  date: string;
  stadium: number | null;
  stadiumName: string;
  stadiums: Stadium[];
  races: RaceSummary[];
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
  races,
  updatedAtUtc,
  onDateChange,
  onStadiumChange,
  refreshing,
  onReload,
}: RaceFiltersProps) {
  const sorted = sortRacesForList(races);
  const now = Date.now();
  return (
    <section className={styles.panel}>
      <div className={styles.banner}>
        <Title order={1}>開催一覧</Title>
        <span><IconMapPin size={16} />開催場 {stadiumName}</span>
      </div>
      <div className={styles.days}>
        <Button variant="subtle" leftSection={<IconChevronLeft size={16} />}
          onClick={() => onDateChange(shiftJapanDate(date, -1))}>
          前日
        </Button>
        <span><IconCalendarEvent size={21} />日付 {formatJapanDate(date)}</span>
        <Button variant="subtle" rightSection={<IconChevronRight size={16} />}
          onClick={() => onDateChange(shiftJapanDate(date, 1))}>
          翌日
        </Button>
        <Button variant="white" onClick={() => onDateChange(todayInJapan())}>
          今日
        </Button>
      </div>
      <div className={styles.toolbar}>
        <h2>開催場</h2>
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
        <span className={styles.updated}>更新時刻 {formatJapanTime(updatedAtUtc)}</span>
        <Button variant="light" aria-label="再読み込み" loading={refreshing} onClick={onReload} leftSection={<IconRefresh size={17} />}>
          再読み込み
        </Button>
      </div>
      {stadiums.length > 0 && (
        <div className={styles.grid} role="group" aria-label="開催場を選択">
          <button type="button" aria-pressed={stadium === null} onClick={() => onStadiumChange(null)}>
            <strong><IconLayoutGrid size={19} />全場</strong>
            <small>{stadiums.length}場・全{races.length}レース</small>
          </button>
          {stadiums.map(({ stadium_number: number, stadium_name: name }) => {
            const meeting = sorted.filter((race) => race.stadium_number === number);
            const next = meeting.find((race) =>
              ['open', 'scheduled'].includes(race.race_status) && Date.parse(race.closed_at_utc) > now,
            );
            const cancelled = meeting.every((race) => race.race_status === 'cancelled');
            return (
              <button key={number} type="button" aria-pressed={stadium === number}
                onClick={() => onStadiumChange(number)}>
                <strong><b>{String(number).padStart(2, '0')}</b>{name}</strong>
                <small>
                  {next ? (
                    <><IconClock size={14} />{next.race_number}R 締切 {formatJapanTime(next.closed_at_utc)}</>
                  ) : cancelled ? '中止' : '受付終了'}
                </small>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
