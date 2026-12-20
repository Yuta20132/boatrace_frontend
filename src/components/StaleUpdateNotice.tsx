import { Alert, Button, Stack, Text } from '@mantine/core';
import { Timestamp } from './Timestamp';

type StaleUpdateNoticeProps = {
  lastFetchedAtUtc: string | null;
  onRetry: () => void;
};

export function StaleUpdateNotice({
  lastFetchedAtUtc,
  onRetry,
}: StaleUpdateNoticeProps) {
  return (
    <Alert color="yellow" title="更新に失敗しました">
      <Stack gap="sm">
        <Timestamp label="最終取得時刻" value={lastFetchedAtUtc} />
        <Text>
          前回取得した値を表示しています。この表示は最新の成功更新ではありません。
        </Text>
        <Button variant="light" onClick={onRetry}>
          再試行
        </Button>
      </Stack>
    </Alert>
  );
}
