import { Table } from '@mantine/core';
import { useSearchParams } from 'react-router';
import type { PredictionDetail, RaceEntry, RaceWeather } from '../../api/types';
import { formatProbability } from '../../lib/formatters';
import { parseAsOfParam } from '../../lib/asOf';
import { useEvidence } from '../analysis/useEvidence';
import { topFiveProbabilitySum } from '../predictions/combinations';
import styles from './EntryTable.module.css';

export const conditions = {
  向かい風: '向かい風',
  追い風: '追い風',
  横風: '横風',
  無風: '無風',
  wind_low: '風速 0〜2m/s',
  wind_mid: '風速 3〜5m/s',
  wind_high: '風速 6m/s以上',
  wave_low: '波高 0〜2cm',
  wave_mid: '波高 3〜5cm',
  wave_high: '波高 6cm以上',
  day: '18時前',
  night: '18時以降',
};

export function WaterControl({
  value,
  onChange,
  weather,
}: {
  value: string;
  onChange: (v: string) => void;
  weather?: RaceWeather | null;
}) {
  const wind = weather?.relative_wind_direction;
  return (
    <div className={styles.filters}>
      <label>
        比較条件
        <select value={value} onChange={(e) => onChange(e.currentTarget.value)}>
          {Object.entries(conditions).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
              {wind === key ? '（現在）' : ''}
            </option>
          ))}
        </select>
      </label>
      <span className={styles.note}>
        全国180日・完走分。各レースの展示時の気象、時間帯は日本時間の締切で集計。
      </span>
    </div>
  );
}

export function WaterCells({
  entry,
  condition,
}: {
  entry: RaceEntry | null;
  condition: string;
}) {
  const row = entry?.water_records?.[condition];
  if (!row?.starts)
    return (
      <Table.Td colSpan={6}>{entry?.water_records ? '対象の完走記録なし' : '—'}</Table.Td>
    );
  return (
    <>
      <Table.Td>{row.starts}走</Table.Td>
      {[
        row.wins,
        row.seconds,
        row.thirds,
        row.wins + row.seconds,
        row.wins + row.seconds + row.thirds,
      ].map((n, i) => (
        <Table.Td key={i}>
          {formatProbability(n / row.starts)}
          <span className={styles.share}>{n}走</span>
        </Table.Td>
      ))}
    </>
  );
}

export function ForecastCells({
  prediction,
  boat,
}: {
  prediction?: PredictionDetail;
  boat: number;
}) {
  const i = boat - 1;
  const a = prediction?.first_place_probabilities[i],
    b = prediction?.second_place_probabilities?.[i],
    c = prediction?.third_place_probabilities?.[i];
  const previous = prediction?.before_exhibition_first?.[i];
  const delta = previous != null && a != null ? Math.round((a - previous) * 1000) / 10 : null;
  return (
    <>
      {[
        a,
        b,
        c,
        a != null && b != null ? a + b : null,
        a != null && b != null && c != null ? a + b + c : null,
      ].map((p, i) => (
        <Table.Td key={i}>
          {formatProbability(p)}
          {p != null && (
            <div className={styles.rate} aria-hidden="true">
              <div style={{ width: p * 100 + '%' }} />
            </div>
          )}
        </Table.Td>
      ))}
      <Table.Td>
        {delta == null ? '—' : (delta > 0 ? '+' : '') + delta.toFixed(1) + 'pt'}
        {previous != null && (
          <span className={styles.share}>前 {formatProbability(previous)}</span>
        )}
      </Table.Td>
    </>
  );
}

const metrics: Record<string, string> = {
  exhibition_time_sec: '展示タイム',
  exhibition_st: '展示ST',
  average_st: '平均ST',
  wind_speed_mps: '風速',
  wave_height_cm: '波高',
  motor_top_2_percent: 'モーター2連率',
};
export function ForecastSummary({
  prediction,
  inside,
}: {
  prediction?: PredictionDetail;
  inside?: RaceEntry;
}) {
  const [params] = useSearchParams();
  const evidence = useEvidence(
    prediction?.prediction_id ?? null,
    parseAsOfParam(params.get('as_of')),
    !!prediction,
    params.get('scenario'),
  );
  if (!prediction)
    return <div className={styles.note}>公開済みの予測データがありません。</div>;
  const top =
    prediction.trifectas.length >= 5 ? topFiveProbabilitySum(prediction.trifectas) : null;
  const n = prediction.evaluated_races,
    hits = prediction.top_five_hits;
  const wins = inside?.frame_stats?.find((row) => row.entry_number === 1)?.wins;
  const total = Object.values(wins ?? {}).reduce((sum, v) => sum + v, 0);
  const escape =
    total && !wins?.['不明']
      ? (prediction.first_place_probabilities[0] * (wins?.['逃げ'] ?? 0)) / total
      : null;
  return (
    <div className={styles.forecast}>
      <div>
        <span>上位5組の合計</span>
        <b>{formatProbability(top)}</b>
      </div>
      <div>
        <span>上位5組以外</span>
        <b>{formatProbability(top == null ? null : Math.max(0, 1 - top))}</b>
      </div>
      <div>
        <span>イン逃げ参考値</span>
        <b>{formatProbability(escape)}</b>
      </div>
      <p>
        同じモデルの直近の上位5組的中率　
        {n && hits != null
          ? formatProbability(hits / n) + '（' + hits + ' / ' + n + '走）'
          : '集計対象なし'}
      </p>
      <details>
        <summary>算出方法と予測の根拠</summary>
        <p>
          全120組を着順別に合算。1着差は展示タイム初回公開前の同一モデルとの比較です。上位5組以外は予測の分散の目安です。
        </p>
        <p>
          イン逃げ参考値は1号艇の1着確率 ×
          過去180日の1枠勝利時の逃げ割合。的中率は予測時点で結果が判明した直近最大100走を対象とし、同着などを除きます。
        </p>
        {evidence.isPending
          ? '取得中'
          : evidence.isError
            ? '根拠を取得できません'
            : evidence.data?.data.items.length
              ? evidence.data.data.items.map((item) => (
                  <p key={item.evidence_id}>
                    {item.entry_number ? item.entry_number + '号艇 ' : ''}
                    {metrics[item.metric] ?? item.metric}　{String(item.value ?? '—')}
                    {item.unit === 'sec' ? '秒' : item.unit}
                  </p>
                ))
              : '公開された根拠なし'}
      </details>
    </div>
  );
}
