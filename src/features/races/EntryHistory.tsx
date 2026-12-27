import { Table } from '@mantine/core';
import { formatExhibitionStartTiming, formatProbability } from '../../lib/formatters';
import type { RaceEntry } from './api';
import { BOAT_NUMBERS } from './entryDisplay';
import styles from './EntryTable.module.css';

export type HistoryView = '枠別勝率' | '今節成績' | '決まり手';
const techniques = ['逃げ', '差し', 'まくり', 'まくり差し', '抜き', '恵まれ'];
const headers = {
  枠別勝率: ['枠', '完走数', '勝率', '1着率', '2連率', '3連率'],
  今節成績: ['着順・枠・進入・ST（古い順）'],
  決まり手: ['1着数', ...techniques, '他・不明'],
};

export function HistoryHeaders({ view }: { view: HistoryView }) {
  return headers[view].map((title) => (
    <Table.Th key={title} scope="col">
      {title}
    </Table.Th>
  ));
}

export function HistoryControls({
  view,
  frame,
  onFrame,
}: {
  view: HistoryView;
  frame: string;
  onFrame: (value: string) => void;
}) {
  if (view === '今節成績') {
    return (
      <div className={styles.note}>
        今節の公開済みの結果を、このレースの直前まで表示します。
      </div>
    );
  }
  return (
    <div className={styles.filters}>
      <label>
        対象枠
        <select value={frame} onChange={(event) => onFrame(event.currentTarget.value)}>
          {view === '決まり手' && <option value="all">全枠</option>}
          <option value="current">今回の枠</option>
          {BOAT_NUMBERS.map((n) => (
            <option key={n} value={n}>
              {n}枠
            </option>
          ))}
        </select>
      </label>
      <span>直近180日・全国</span>
      <div className={styles.note}>
        {view === '枠別勝率'
          ? '勝率は1〜6着の平均着順点。グレード・優勝戦の情報がある場合は加点します。'
          : '各決まり手の回数と、1着数に占める割合を表示します。'}
      </div>
    </div>
  );
}

function MeetingCells({ entry }: { entry: RaceEntry | null }) {
  const starts = entry?.meeting_starts;
  if (!starts?.length)
    return (
      <Table.Td>
        {!entry ? '—' : starts == null ? '開催情報なし' : '公開済みの結果なし'}
      </Table.Td>
    );
  return (
    <Table.Td>
      <div className={styles.starts}>
        {starts.map((start) => (
          <div key={start.race_date + '-' + start.race_number}>
            <span>
              {start.race_date.slice(5).replace('-', '/')} {start.race_number}R
            </span>
            <strong data-place={start.finish}>
              {/^[1-6]$/.test(start.finish) ? start.finish + '着' : start.finish}
            </strong>
            <span>
              {start.entry_number}枠 → {start.course ?? '—'}コース
            </span>
            <span>ST {formatExhibitionStartTiming(start.st)}</span>
          </div>
        ))}
      </div>
    </Table.Td>
  );
}

export function HistoryCells({
  entry,
  view,
  frame,
}: {
  entry: RaceEntry | null;
  view: HistoryView;
  frame: string;
}) {
  if (view === '今節成績') return <MeetingCells entry={entry} />;
  const lane = frame === 'current' ? entry?.entry_number : Number(frame);
  const stats = entry?.frame_stats?.filter(
    (row) => frame === 'all' || row.entry_number === lane,
  );
  const first = stats?.[0];
  if (!first || !first.starts) {
    return (
      <Table.Td colSpan={headers[view].length}>
        {entry?.frame_stats ? '該当する完走記録なし' : '—'}
      </Table.Td>
    );
  }
  const counts = new Map<string, number>();
  let total = 0;
  for (const row of stats ?? []) {
    for (const [label, count] of Object.entries(row.wins ?? {})) {
      const key = techniques.includes(label) ? label : '他・不明';
      counts.set(key, (counts.get(key) ?? 0) + count);
      total += count;
    }
  }
  if (view === '枠別勝率') {
    return (
      <>
        <Table.Td>{first.entry_number}枠</Table.Td>
        <Table.Td>{first.starts}走</Table.Td>
        <Table.Td>
          <strong>{(first.points / first.starts).toFixed(2)}</strong>
        </Table.Td>
        {[total, first.top_two, first.top_three].map((value, index) => (
          <Table.Td key={index}>
            {formatProbability(value / first.starts)}
            <div className={styles.rate} aria-hidden="true">
              <div style={{ width: (value * 100) / first.starts + '%' }} />
            </div>
          </Table.Td>
        ))}
      </>
    );
  }
  return (
    <>
      <Table.Td>
        <strong>{total}勝</strong>
      </Table.Td>
      {headers.決まり手.slice(1).map((key) => {
        const count = counts.get(key) ?? 0;
        return (
          <Table.Td key={key}>
            {count}回
            <span className={styles.share}>
              {total ? formatProbability(count / total) : '—'}
            </span>
          </Table.Td>
        );
      })}
    </>
  );
}
