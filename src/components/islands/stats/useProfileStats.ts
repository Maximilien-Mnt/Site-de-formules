import { useMemo, useState, useEffect } from 'react';
import { profileStats, type ProfileStatsInput, type ProfileStats } from '@/lib/stats';
import { buildProfileStatsInput } from '@/lib/stats-guest';

export interface UseProfileStatsResult {
  data: ProfileStats | null;
  loading: boolean;
  error: string | null;
}

export function useProfileStats(period: '7d' | '30d' | 'all' = 'all', inputOverride?: ProfileStatsInput): UseProfileStatsResult {
  const [data, setData] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    try {
      const input: ProfileStatsInput = inputOverride ?? buildProfileStatsInput();
      const result = profileStats(input);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'stats.profile.error');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [period, inputOverride]);

  return { data, loading, error };
}
