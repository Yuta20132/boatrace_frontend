import { Button, Stack, Text, Title } from '@mantine/core';
import type { AnalysisObservation, AnalysisPayload } from './api';
import { isAnalysisGenerating, isAnalysisReadable } from './api';

type AnalysisSectionProps = {
  predictionPublished: boolean;
  status: string | null;
  payload: AnalysisPayload | null;
  failed: boolean;
  limitReached: boolean;
  onRecheck?: () => void;
  onOpenEvidence: (
    observation: AnalysisObservation,
    trigger: HTMLButtonElement,
  ) => void;
};

export function AnalysisSection({
  predictionPublished,
  status,
  payload,
  failed,
  limitReached,
  onRecheck,
  onOpenEvidence,
}: AnalysisSectionProps) {
  const showBody = isAnalysisReadable(status) && payload !== null;

  return (
    <Stack gap="sm" aria-label="解説">
      <Title order={3}>解説</Title>
      {!predictionPublished ? <Text>解説待ち</Text> : null}
      {predictionPublished &&
      isAnalysisGenerating(status) &&
      !limitReached &&
      !failed ? (
        <Text>解説を生成中</Text>
      ) : null}
      {predictionPublished && limitReached && !failed ? (
        <Stack gap="xs">
          <Text>解説を生成中</Text>
          <Button variant="light" onClick={onRecheck}>
            解説を再確認
          </Button>
        </Stack>
      ) : null}
      {failed || status === 'failed' ? <Text>解説を取得できません</Text> : null}
      {status === 'fallback' ? <Text>固定ルールによる要約</Text> : null}
      {showBody ? (
        <>
          <Title order={4}>予測の要約</Title>
          <Text>{payload.summary}</Text>
          <Title order={4}>確認できた事実</Title>
          {(payload.observations ?? []).map((observation) => (
            <Stack key={observation.text} gap={4}>
              <Text>{observation.text}</Text>
              {(observation.evidence_ids ?? []).length > 0 ? (
                <Button
                  variant="subtle"
                  size="compact-sm"
                  onClick={(event) =>
                    onOpenEvidence(observation, event.currentTarget)
                  }
                >
                  根拠を見る
                </Button>
              ) : null}
            </Stack>
          ))}
          <Title order={4}>不足している情報</Title>
          {(payload.limitations ?? []).map((item) => (
            <Text key={item}>{item}</Text>
          ))}
        </>
      ) : null}
    </Stack>
  );
}
