import { Button, Group, TextInput } from '@mantine/core';
import { useState } from 'react';
import {
  DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC,
  DESIGN_REFERENCE_AS_OF_UTC,
  japanDateTimeLocalToUtcIso,
  utcIsoToJapanDateTimeLocal,
} from '../../lib/asOf';

type AsOfControlsProps = {
  asOf: string | null;
  onSelectAsOf: (asOf: string) => void;
  onReturnToLatest: () => void;
};

export function AsOfControls({
  asOf,
  onSelectAsOf,
  onReturnToLatest,
}: AsOfControlsProps) {
  const [localValue, setLocalValue] = useState(
    asOf ? utcIsoToJapanDateTimeLocal(asOf) : '2026-12-19T20:35:08',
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
        onClick={() => {
          const next = japanDateTimeLocalToUtcIso(localValue);
          if (next) {
            onSelectAsOf(next);
          }
        }}
      >
        この時刻を表示
      </Button>
      <Button
        variant="light"
        onClick={() => onSelectAsOf(DESIGN_COMMENTARY_HIDDEN_AS_OF_UTC)}
      >
        20:35:08を表示
      </Button>
      <Button
        variant="light"
        onClick={() => onSelectAsOf(DESIGN_REFERENCE_AS_OF_UTC)}
      >
        20:36:00を表示
      </Button>
      {asOf ? (
        <Button variant="default" onClick={onReturnToLatest}>
          最新へ戻る
        </Button>
      ) : null}
    </Group>
  );
}
