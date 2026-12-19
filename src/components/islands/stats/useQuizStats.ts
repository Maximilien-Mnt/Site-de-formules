import { useMemo, useState, useEffect } from 'react';
import { quizStats, type QuizStatsInput, type QuizStats } from '@/lib/stats';
import { buildQuizStatsInput } from '@/lib/stats-guest';

export interface UseQuizStatsResult {
  data: QuizStats | null;
  loading: boolean;
  error: string | null;
}

export function useQuizStats(period: '7d' | '30d' | 'all' = 'all', inputOverride?: QuizStatsInput): UseQuizStatsResult {
  const [data, setData] = useState<QuizStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    try {
      const input: QuizStatsInput = inputOverride ?? buildQuizStatsInput();
      // `period` est appliqué au niveau appelant (D15) ou ici sur les réponses filtrées par date.
      // Pour garder le moteur pur, on passe les réponses telles quelles ; l'appelant filtre par période.
      const result = quizStats(input);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'stats.quiz.error');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [period, inputOverride]);

  return { data, loading, error };
}
