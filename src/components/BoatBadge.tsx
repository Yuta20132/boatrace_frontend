import { Badge } from '@mantine/core';

const boatColors: Record<number, string> = {
  1: 'white',
  2: 'dark',
  3: 'red',
  4: 'blue',
  5: 'yellow',
  6: 'green',
};

type BoatBadgeProps = {
  entryNumber: number;
};

export function BoatBadge({ entryNumber }: BoatBadgeProps) {
  const color = boatColors[entryNumber] ?? 'gray';
  const textColor = entryNumber === 1 || entryNumber === 5 ? 'dark' : 'white';

  return (
    <Badge
      color={color}
      variant="filled"
      c={textColor}
      aria-label={`${entryNumber}号艇`}
      style={entryNumber === 1 ? { border: '1px solid #868e96' } : undefined}
    >
      {entryNumber}
    </Badge>
  );
}
