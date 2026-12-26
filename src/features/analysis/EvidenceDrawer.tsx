import { Button, Drawer, Stack, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { BoatBadge } from '../../components/BoatBadge';
import { Timestamp } from '../../components/Timestamp';
import type { EvidenceItem } from './api';
import { formatEvidenceValue, mapEvidenceIds } from './mapEvidence';

type EvidenceDrawerProps = {
  opened: boolean;
  onClose: () => void;
  evidenceIds: string[];
  evidenceList: EvidenceItem[] | null;
  loading: boolean;
  failed: boolean;
  onRetry?: () => void;
};

export function EvidenceDrawer({
  opened,
  onClose,
  evidenceIds,
  evidenceList,
  loading,
  failed,
  onRetry,
}: EvidenceDrawerProps) {
  const isSmartphone = useMediaQuery('(max-width: 61.99em)');
  const resolved = mapEvidenceIds(evidenceIds, failed ? [] : evidenceList);

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      title="根拠"
      position="right"
      size={isSmartphone ? '100%' : 'md'}
      returnFocus
      closeButtonProps={{ 'aria-label': '根拠を閉じる' }}
    >
      <Stack gap="md" aria-label="根拠一覧">
        {loading ? <Text>根拠を取得中</Text> : null}
        {!loading && failed ? (
          <Stack gap="sm">
            <Text>根拠を取得できません</Text>
            {onRetry ? (
              <Button variant="light" onClick={onRetry}>
                再試行
              </Button>
            ) : null}
          </Stack>
        ) : null}
        {!loading && !failed
          ? resolved.map((item) => {
              if (item.kind === 'missing') {
                return (
                  <Text key={item.evidenceId}>根拠を取得できません</Text>
                );
              }
              const evidence = item.evidence;
              return (
                <Stack key={evidence.evidence_id} gap={4}>
                  {evidence.entry_number == null ? (
                    <Text>—</Text>
                  ) : (
                    <BoatBadge entryNumber={evidence.entry_number} />
                  )}
                  <Text>
                    値 {formatEvidenceValue(evidence.value)}
                    {evidence.unit ? ` ${evidence.unit}` : ''}
                  </Text>
                  <Timestamp
                    label="利用可能時刻"
                    value={evidence.available_at_utc}
                  />
                </Stack>
              );
            })
          : null}
      </Stack>
    </Drawer>
  );
}
