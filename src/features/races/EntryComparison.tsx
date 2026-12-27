import { Table } from '@mantine/core';
import { formatMissing, formatProbability } from '../../lib/formatters';
import type { RaceEntry } from './api';
import styles from './EntryTable.module.css';

const times = [
  ['exhibition_time_sec', '展示'],
  ['lap_time_sec', '一周'],
  ['half_lap_time_sec', '半周'],
  ['turn_time_sec', '回り足'],
  ['straight_time_sec', '直線'],
] as const;
type TimeKey = (typeof times)[number][0];
const ratings = [
  ['motor_rating', '総合'],
  ['acceleration_rating', '出足'],
  ['straight_rating', '伸び'],
  ['turn_rating', '回り足'],
  ['acceleration_turn_rating', '出足・回足'],
  ['approach_rating', '行き足'],
  ['pit_exit_rating', 'ピット離れ'],
] as const;
const headers = {
  独自展示: ['展示評価', '起こし'],
  機力評価: ['選手コメント'],
  節間順位: ['順位', '得点率', '得点', '減点', '前検タイム', '前検順位'],
  展開: ['逃げ率', '逃がし率', '差され率', 'まくられ率', 'まくり差され率'],
  '近況・ST': ['着順（新しい順）', '1着率', '2連率', '3連率', '平均ST', 'ST順位', '本番−展示'],
};
export type Comparison = keyof typeof headers;
const notes: Record<Comparison, string> = {
  独自展示: '単位は秒。各項目の計測艇内で速い順に順位を表示します。',
  機力評価: '場が公表した評価と、このレースまたは今節の最新コメントです。',
  節間順位: '前検順位は今節の計測者全員で比較。順位の下に計測人数を表示します。',
  展開: '全国180日。逃がし率は2コース、他は1コースで完走したうち、勝者のコースと決まり手が判明した走が対象です。',
  '近況・ST':
    '全国180日以内の直近完走分。ST順位は平均順位、本番−展示は両方のSTがある走の平均差（秒）です。',
};

export function ComparisonNote({
  view,
  limit,
  onLimit,
}: {
  view: Comparison;
  limit: number;
  onLimit: (n: number) => void;
}) {
  return (
    <div className={styles.filters}>
      {view === '近況・ST' && (
        <label>
          集計対象
          <select value={limit} onChange={(e) => onLimit(Number(e.currentTarget.value))}>
            <option value={10}>直近10走</option>
            <option value={30}>直近30走</option>
          </select>
        </label>
      )}
      <div className={styles.note}>{notes[view]}</div>
    </div>
  );
}

function visibleTimes(entries: RaceEntry[]) {
  return times.filter(
    ([field]) => field !== 'half_lap_time_sec' || entries.some((e) => e[field] != null),
  );
}
function visibleRatings(entries: RaceEntry[]) {
  return ratings.filter(([field], i) => i < 4 || entries.some((e) => e[field] != null));
}
export function ComparisonHeaders({
  view,
  entries,
}: {
  view: Comparison;
  entries: RaceEntry[];
}) {
  const prefix =
    view === '独自展示'
      ? visibleTimes(entries)
      : view === '機力評価'
        ? visibleRatings(entries)
        : [];
  return [...prefix.map(([, label]) => label), ...headers[view]].map((label) => (
    <Table.Th key={label} scope="col">
      {label}
    </Table.Th>
  ));
}

function TimedCell({
  value,
  entries,
  field,
}: {
  value: number | null | undefined;
  entries: RaceEntry[];
  field: TimeKey;
}) {
  if (value == null || value <= 0) return <Table.Td>—</Table.Td>;
  const measured = entries.map((e) => e[field]).filter((t): t is number => t != null && t > 0);
  const rank = 1 + measured.filter((t) => t < value).length;
  return (
    <Table.Td className={rank === 1 && measured.length > 1 ? styles.fastest : undefined}>
      {seconds(value)}
      <span className={styles.share}>
        {rank}位 / {measured.length}艇
      </span>
    </Table.Td>
  );
}
function seconds(n: number) {
  return n.toFixed(3).replace(/(\.\d\d)0$/, '$1');
}

function Standings({ entry }: { entry: RaceEntry | null }) {
  const rows = entry?.standings ?? [];
  return (
    <>
      {(['ranking', 'score_rate', 'points', 'penalty_points'] as const).map((field) => (
        <Table.Td key={field}>
          {rows.length
            ? rows.map((row, i) => (
                <div key={i}>
                  {field === 'ranking' && row.stage_label && (
                    <span className={styles.share}>{row.stage_label}</span>
                  )}
                  {field === 'score_rate' && row.score_rate != null
                    ? seconds(row.score_rate)
                    : formatMissing(row[field])}
                  {field === 'ranking' && row.remarks && (
                    <span className={styles.share}>{row.remarks}</span>
                  )}
                </div>
              ))
            : '—'}
        </Table.Td>
      ))}
      <Table.Td>
        {entry?.inspection_time != null ? seconds(entry.inspection_time) + '秒' : '—'}
      </Table.Td>
      <Table.Td>
        {entry?.inspection_rank != null ? (
          <>
            {entry.inspection_rank}位
            <span className={styles.share}>{entry.inspection_count}人中</span>
          </>
        ) : (
          '—'
        )}
      </Table.Td>
    </>
  );
}

function average(values: (number | null | undefined)[], digits = 2) {
  const valid = values.filter((x): x is number => x != null);
  return valid.length
    ? (valid.reduce((sum, x) => sum + x, 0) / valid.length).toFixed(digits)
    : '—';
}
function Recent({ entry, limit }: { entry: RaceEntry | null; limit: number }) {
  const starts = entry?.recent_starts?.slice(0, limit);
  if (!starts?.length)
    return (
      <Table.Td colSpan={headers['近況・ST'].length}>{starts ? '完走記録なし' : '—'}</Table.Td>
    );
  const diffs = starts.flatMap((s) =>
    s.st != null && s.exhibition_st != null ? [s.st - s.exhibition_st] : [],
  );
  return (
    <>
      <Table.Td>
        <div className={styles.places}>
          {starts.map((s, i) => (
            <span
              key={i}
              data-place={s.finish}
              title={s.race_date + ' ' + s.race_number + 'R・' + s.entry_number + '枠'}
            >
              {s.finish}
            </span>
          ))}
        </div>
        <span className={styles.share}>{starts.length}走</span>
      </Table.Td>
      {[1, 2, 3].map((n) => (
        <Table.Td key={n}>
          {formatProbability(
            starts.filter((s) => Number(s.finish) <= n).length / starts.length,
          )}
        </Table.Td>
      ))}
      <Table.Td>{average(starts.map((s) => s.st))}</Table.Td>
      <Table.Td>
        {average(
          starts.map((s) => s.st_rank),
          1,
        )}
      </Table.Td>
      <Table.Td>
        {average(diffs, 3)}
        <span className={styles.share}>{diffs.length}走</span>
      </Table.Td>
    </>
  );
}

export function ComparisonCells({
  view,
  entry,
  entries,
  limit,
}: {
  view: Comparison;
  entry: RaceEntry | null;
  entries: RaceEntry[];
  limit: number;
}) {
  switch (view) {
    case '独自展示':
      return (
        <>
          {visibleTimes(entries).map(([field]) => (
            <TimedCell key={field} entries={entries} field={field} value={entry?.[field]} />
          ))}
          <Table.Td>
            {entry?.exhibition_rating_mark || formatMissing(entry?.exhibition_rating)}
            {entry?.rating_max != null &&
              entry.exhibition_rating != null &&
              ' / ' + entry.rating_max}
          </Table.Td>
          <Table.Td>
            {entry?.start_type === 'S'
              ? 'スロー'
              : entry?.start_type === 'D'
                ? 'ダッシュ'
                : '—'}
          </Table.Td>
        </>
      );
    case '機力評価':
      return (
        <>
          {visibleRatings(entries).map(([field]) => (
            <Table.Td key={field}>{formatMissing(entry?.[field])}</Table.Td>
          ))}
          <Table.Td className={styles.comment}>{formatMissing(entry?.racer_comment)}</Table.Td>
        </>
      );
    case '節間順位':
      return <Standings entry={entry} />;
    case '近況・ST':
      return <Recent entry={entry} limit={limit} />;
    case '展開': {
      const stats = entry?.course_stats;
      return (['escapes', 'allowed', 'passed', 'swept', 'swept_passed'] as const).map(
        (key) => {
          const total = key === 'allowed' ? stats?.second : stats?.inside;
          return (
            <Table.Td key={key}>
              {total && stats ? (
                <>
                  <strong>{formatProbability(stats[key] / total)}</strong>
                  <span className={styles.share}>
                    {stats[key]} / {total}走
                  </span>
                </>
              ) : (
                '—'
              )}
            </Table.Td>
          );
        },
      );
    }
  }
}
