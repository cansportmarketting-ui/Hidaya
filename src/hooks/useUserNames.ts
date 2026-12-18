import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Batch-fetches profile full_name for a set of user ids.
 * Returns a Record<id, name>. Missing ids fall back to short id.
 */
export function useUserNames(userIds: (string | null | undefined)[]) {
  const ids = Array.from(new Set(userIds.filter(Boolean) as string[])).sort();
  const key = ids.join(',');

  const query = useQuery({
    queryKey: ['profile_names', key],
    enabled: ids.length > 0,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', ids);
      if (error) throw error;
      const map: Record<string, string> = {};
      (data ?? []).forEach((p: any) => { map[p.id] = p.full_name || ''; });
      return map;
    },
  });

  return {
    names: query.data ?? {},
    getName: (id?: string | null) => {
      if (!id) return '';
      return query.data?.[id] || '';
    },
  };
}
