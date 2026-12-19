import { Stack, Text, Title } from '@mantine/core';

type AnalysisSectionProps = {
  status: string | null;
  summary: string | null;
  observations: string[];
  limitations: string[];
};

export function AnalysisSection({
  status,
  summary,
  observations,
  limitations,
}: AnalysisSectionProps) {
  return (
    <Stack gap="sm">
      <Title order={3}>解説</Title>
      {status === 'fallback' ? <Text>固定ルールによる要約</Text> : null}
      <Title order={4}>予測の要約</Title>
      <Text>{summary ?? '解説待ち'}</Text>
      <Title order={4}>確認できた事実</Title>
      {observations.map((item) => (
        <Text key={item}>{item}</Text>
      ))}
      <Title order={4}>不足している情報</Title>
      {limitations.map((item) => (
        <Text key={item}>{item}</Text>
      ))}
    </Stack>
  );
}
