import { Stack, Text } from '@mantine/core';
import { Timestamp } from '../../components/Timestamp';
import type { OddsSnapshot } from './api';

type OddsSnapshotMetaProps = {
  snapshot: OddsSnapshot | null;
  asOf: string | null;
};

export function OddsSnapshotMeta({ snapshot, asOf }: OddsSnapshotMetaProps) {
  return (
    <Stack gap={4} aria-label="オッズの時刻">
      <Text size="sm">{asOf ? '参照時刻: 指定時点' : '参照時刻: 最新'}</Text>
      {asOf ? <Timestamp label="参照時刻" value={asOf} /> : null}
      <Timestamp
        label="配信元の更新時刻"
        value={snapshot?.source_updated_at_utc}
      />
      <Timestamp label="取得時刻" value={snapshot?.fetched_at_utc} />
      <Text size="sm">
        締切時オッズ:{' '}
        {snapshot ? (snapshot.is_closing ? 'はい' : 'いいえ') : '—'}
      </Text>
      <Text size="xs" c="dimmed">
        オッズ項目名はフロント側の仮置きであり、API契約ではありません。
      </Text>
    </Stack>
  );
}
