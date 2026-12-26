import { Badge } from '@mantine/core';

const boatColors: Record<number, string> = {
  1: 'white',
  2: '#202833',
  3: 'red',
  4: 'blue',
  5: '#ffda16',
  6: '#008453',
};

type BoatBadgeProps = {
  entryNumber: number;
};

export function BoatBadge({ entryNumber }: BoatBadgeProps) {
  const color = boatColors[entryNumber] ?? 'gray';
  const textColor = entryNumber === 1 || entryNumber === 5 ? 'dark' : 'white';

  return (
    <Badge
      radius={4}
      size="lg"
      w="1.75em"
      h="1.75em"
      px={0}
      fz="sm"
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
