import type { EvidenceItem } from './api';

export type ResolvedEvidence =
  | { kind: 'found'; evidence: EvidenceItem }
  | { kind: 'missing'; evidenceId: string };

export function mapEvidenceIds(
  evidenceIds: readonly string[],
  evidenceList: readonly EvidenceItem[] | null | undefined,
): ResolvedEvidence[] {
  const byId = new Map(
    (evidenceList ?? []).map((item) => [item.evidence_id, item]),
  );

  return evidenceIds.map((evidenceId) => {
    const evidence = byId.get(evidenceId);
    if (!evidence) {
      return { kind: 'missing', evidenceId };
    }
    return { kind: 'found', evidence };
  });
}

export function formatEvidenceValue(
  value: number | string | boolean | null | undefined,
): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  return String(value);
}
