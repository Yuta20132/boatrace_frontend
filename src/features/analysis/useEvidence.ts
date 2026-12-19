import { useQuery } from '@tanstack/react-query';
import { keys } from '../../api/queryKeys';
import { fetchEvidence } from './api';

export function useEvidence(
  predictionId: string | null,
  asOf: string | null,
  enabled: boolean,
  scenario: string | null,
) {
  return useQuery({
    queryKey: [...keys.evidence(predictionId ?? '', asOf), scenario],
    queryFn: ({ signal }) => fetchEvidence(predictionId ?? '', asOf, signal),
    enabled: Boolean(predictionId) && enabled,
  });
}
