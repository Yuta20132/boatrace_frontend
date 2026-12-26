import { Link, useSearchParams } from 'react-router';
import type { RaceEntry } from '../../api/types';

function racerPageTo(racerNumber: string, scenario: string | null): string {
  const params = new URLSearchParams();
  if (scenario) {
    params.set('scenario', scenario);
  }
  const query = params.toString();
  return query ? `/racers/${racerNumber}?${query}` : `/racers/${racerNumber}`;
}

type RacerNameProps = {
  entry: RaceEntry | null | undefined;
  showNumber?: boolean;
};

export function RacerName({ entry, showNumber = false }: RacerNameProps) {
  const [searchParams] = useSearchParams();
  const name = entry?.racer_name;
  const number = entry?.racer_number;
  if (!name) return '—';
  if (!number) return name;

  const to = racerPageTo(number, searchParams.get('scenario'));
  return (
    <>
      <Link to={to}>{name}</Link>
      {showNumber && (
        <>
          {' ('}<Link to={to}>{number}</Link>{')'}
        </>
      )}
    </>
  );
}
