import { Alert, Button, Stack, Text } from '@mantine/core';
import { describeApiError } from '../api/errors';

type FetchErrorProps = {
  error: unknown;
  onRetry?: () => void;
};

export function FetchError({ error, onRetry }: FetchErrorProps) {
  return (
    <Alert color="red" title="取得に失敗しました">
      <Stack gap="sm">
        <Text>{describeApiError(error)}</Text>
        {onRetry ? (
          <Button variant="light" onClick={onRetry}>
            再試行
          </Button>
        ) : null}
      </Stack>
    </Alert>
  );
}
