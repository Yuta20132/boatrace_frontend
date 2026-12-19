import { Drawer, Text } from '@mantine/core';

type EvidenceDrawerProps = {
  opened: boolean;
  onClose: () => void;
};

export function EvidenceDrawer({ opened, onClose }: EvidenceDrawerProps) {
  return (
    <Drawer opened={opened} onClose={onClose} title="根拠">
      <Text>根拠を見る操作の受け皿です。詳細表示は後続の実装で追加します。</Text>
    </Drawer>
  );
}
