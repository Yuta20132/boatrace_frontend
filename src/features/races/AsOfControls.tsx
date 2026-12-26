import { Button, Group, TextInput } from '@mantine/core';
import { useState } from 'react';
import {
  japanDateTimeLocalToUtcIso,
  utcIsoToJapanDateTimeLocal,
} from '../../lib/asOf';

type AsOfControlsProps = {
  defaultTime: string;
  asOf: string | null;
  onSelectAsOf: (asOf: string) => void;
  onReturnToLatest: () => void;
};

export function AsOfControls({
  defaultTime,
  asOf,
  onSelectAsOf,
  onReturnToLatest,
}: AsOfControlsProps) {
  const [localValue, setLocalValue] = useState(
    () => utcIsoToJapanDateTimeLocal(asOf ?? defaultTime),
  );

  return (
    <Group align="end" aria-label="参照時刻の切り替え">
      <TextInput
        label="参照時刻（日本時間）"
        type="datetime-local"
        step={1}
        value={localValue}
        onChange={(event) => setLocalValue(event.currentTarget.value)}
      />
      <Button
        variant="default"
        disabled={!japanDateTimeLocalToUtcIso(localValue)}
        onClick={() => {
          const next = japanDateTimeLocalToUtcIso(localValue);
          if (next) {
            onSelectAsOf(next);
          }
        }}
      >
        この時刻を表示
      </Button>
      {asOf ? (
        <Button variant="default" onClick={onReturnToLatest}>
          最新へ戻る
        </Button>
      ) : null}
    </Group>
  );
}
