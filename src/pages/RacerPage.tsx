import { Container, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { todayInJapan } from '../lib/datetime';
import { listHref, readListContext } from '../lib/listNavigation';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import { fetchRacer } from '../features/racers/api';
import { RacerRaceList } from '../features/racers/RacerRaceList';

export function RacerPage() {
  const { racerNumber = '' } = useParams();
  const backTo = listHref(readListContext(), todayInJapan());
  const racerQuery = useQuery({
    queryKey: keys.racer(racerNumber),
    queryFn: ({ signal }) => fetchRacer(racerNumber, signal),
    enabled: Boolean(racerNumber),
  });

  if (racerQuery.isPending) {
    return (
      <Container py="md">
        <Skeleton height={180} />
      </Container>
    );
  }

  if (racerQuery.isError || !racerQuery.data) {
    return (
      <Container py="md">
        <Stack>
          <Link to={backTo}>開催一覧へ戻る</Link>
          <FetchError
            error={racerQuery.error}
            onRetry={() => void racerQuery.refetch()}
          />
        </Stack>
      </Container>
    );
  }

  const racer = racerQuery.data.data;

  return (
    <Container py="md">
      <Stack>
        <Link to={backTo}>開催一覧へ戻る</Link>
        <Title order={1}>{racer.racer_name}</Title>
        <Text>登録番号 {racer.racer_number}</Text>
        <Title order={2}>出走したレース</Title>
        <RacerRaceList races={racer.races_provisional} />
      </Stack>
    </Container>
  );
}
