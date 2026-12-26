import { SiteHeader } from '../components/SiteHeader';
import { Container, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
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
      <>
        <SiteHeader backTo={backTo} />
        <Container py="md">
          <FetchError
            error={racerQuery.error}
            onRetry={() => void racerQuery.refetch()}
          />
        </Container>
      </>
    );
  }

  const racer = racerQuery.data.data;

  return (
    <>
    <SiteHeader backTo={backTo} />
    <Container component="main" className="secondary" size="xl" py="md">
      <Stack>
        <Title order={1}>{racer.racer_name}</Title>
        <Text>登録番号 {racer.racer_number}</Text>
        <Title order={2}>出走したレース</Title>
        <RacerRaceList races={racer.races} />
      </Stack>
    </Container>
    </>
  );
}
