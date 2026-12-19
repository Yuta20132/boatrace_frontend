import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api/client';
import { keys } from '../../api/queryKeys';

type Analysis = {
  status: string;
  payload: {
    summary: string;
    observations: string[];
    limitations: string[];
  } | null;
};

export function useAnalysis(predictionId: string | null, asOf: string | null) {
  return useQuery({
    queryKey: keys.analysis(predictionId ?? '', asOf),
    queryFn: ({ signal }) =>
      apiGet<Analysis>(`/predictions/${predictionId}/analysis`, {
        signal,
        searchParams: { as_of: asOf },
      }),
    enabled: Boolean(predictionId),
  });
}
