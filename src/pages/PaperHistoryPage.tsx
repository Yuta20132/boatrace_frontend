import { SiteHeader } from '../components/SiteHeader';
import {
  Alert,
  Container,
  Group,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { keys } from '../api/queryKeys';
import { FetchError } from '../components/FetchError';
import {
  fetchPaperHistory,
  type PaperStrategy,
} from '../features/paper/api';
import {
  paperActionLabel,
  paperFamilyLabel,
  paperOutcomeLabel,
  paperStrategyLabel,
} from '../features/paper/labels';
import { todayInJapan } from '../lib/datetime';
import { listHref, readListContext } from '../lib/listNavigation';

const STRATEGIES: { value: string; label: string }[] = [
  { value: '', label: '全戦略' },
  { value: '4-B', label: '4-B' },
  { value: 'at_least_two', label: '2条件以上' },
  { value: 'all_three', label: '3条件一致' },
];

function parseStrategy(value: string | null): PaperStrategy | null {
  if (value === '4-B' || value === 'at_least_two' || value === 'all_three') {
    return value;
  }
  return null;
}

export function PaperHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const today = todayInJapan();
  const startDate = searchParams.get('start_date') ?? today;
  const endDate = searchParams.get('end_date') ?? today;
  const strategy = parseStrategy(searchParams.get('strategy'));
  const scenario = searchParams.get('scenario');
  const listContext = readListContext();
  const backTo = listHref(
    listContext ?? { date: startDate, stadium: '24' },
    today,
  );

  const historyQuery = useQuery({
    queryKey: [...keys.paperHistory(startDate, endDate, strategy, null), scenario],
    queryFn: ({ signal }) =>
      fetchPaperHistory(startDate, endDate, strategy, null, signal),
  });

  function updateParams(next: {
    startDate?: string;
    endDate?: string;
    strategy?: string;
  }) {
    const params = new URLSearchParams(searchParams);
    params.set('start_date', next.startDate ?? startDate);
    params.set('end_date', next.endDate ?? endDate);
    const nextStrategy = next.strategy === undefined ? (strategy ?? '') : next.strategy;
    if (nextStrategy) {
      params.set('strategy', nextStrategy);
    } else {
      params.delete('strategy');
    }
    setSearchParams(params);
  }

  const history = historyQuery.data ?? null;

  return (
    <>
    <SiteHeader backTo={backTo} />
    <Container component="main" className="secondary" size="xl" py="md">
      <Stack>
        <Title order={1}>仮想購入履歴</Title>
        <Group align="end" wrap="wrap">
          <TextInput
            label="開始日"
            type="date"
            value={startDate}
            onChange={(event) =>
              updateParams({ startDate: event.currentTarget.value })
            }
          />
          <TextInput
            label="終了日"
            type="date"
            value={endDate}
            onChange={(event) =>
              updateParams({ endDate: event.currentTarget.value })
            }
          />
          <Select
            label="戦略"
            value={strategy ?? ''}
            data={STRATEGIES}
            onChange={(value) => updateParams({ strategy: value ?? '' })}
          />
        </Group>
        {historyQuery.isPending ? <Skeleton height={160} /> : null}
        {historyQuery.isError && !history ? (
          <FetchError
            error={historyQuery.error}
            onRetry={() => void historyQuery.refetch()}
          />
        ) : null}
        {history ? (
          <>
            <Table.ScrollContainer minWidth={660} type="native">
              <Table aria-label="戦略別の精算">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>戦略</Table.Th>
                    <Table.Th>購入</Table.Th>
                    <Table.Th>見送り</Table.Th>
                    <Table.Th>未精算</Table.Th>
                    <Table.Th>的中</Table.Th>
                    <Table.Th>収支</Table.Th>
                    <Table.Th>回収率</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {history.totals.map((total) => (
                    <Table.Tr key={total.strategy}>
                      <Table.Td>{paperStrategyLabel(total.strategy)}</Table.Td>
                      <Table.Td>{total.bets}</Table.Td>
                      <Table.Td>{total.skipped}</Table.Td>
                      <Table.Td>{total.pending}</Table.Td>
                      <Table.Td>{total.hits}</Table.Td>
                      <Table.Td>{total.net_yen}円</Table.Td>
                      <Table.Td>
                        {total.roi_pct === null ? '—' : `${total.roi_pct}%`}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
            {history.data.length === 0 ? (
              <Alert aria-label="仮想購入履歴">
                この期間の公開済み仮想購入はありません。
              </Alert>
            ) : (
              <Table.ScrollContainer minWidth={660} type="native">
                <Table aria-label="仮想購入履歴">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>開催日</Table.Th>
                      <Table.Th>R</Table.Th>
                      <Table.Th>版</Table.Th>
                      <Table.Th>戦略</Table.Th>
                      <Table.Th>判定</Table.Th>
                      <Table.Th>組番</Table.Th>
                      <Table.Th>結果</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {history.data.map((entry) => (
                      <Table.Tr
                        key={`${entry.prediction_id}-${entry.strategy}`}
                      >
                        <Table.Td>{entry.race_date}</Table.Td>
                        <Table.Td>
                          <Link to={`/races/${entry.race_id}?tab=paper`}>
                            {entry.race_number}R
                          </Link>
                        </Table.Td>
                        <Table.Td>{paperFamilyLabel(entry.family)}</Table.Td>
                        <Table.Td>{paperStrategyLabel(entry.strategy)}</Table.Td>
                        <Table.Td>{paperActionLabel(entry.action)}</Table.Td>
                        <Table.Td>{entry.ticket ?? '—'}</Table.Td>
                        <Table.Td>{paperOutcomeLabel(entry.outcome)}</Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
            <Text size="sm" c="dimmed">
              公開済みの live 予測だけを表示します。
            </Text>
          </>
        ) : null}
      </Stack>
    </Container>
    </>
  );
}
