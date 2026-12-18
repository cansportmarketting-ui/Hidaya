import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type CleaningArea = Tables<'cleaning_areas'>;

export function useCleaningAreas(activeOnly = false) {
  return useQuery({
    queryKey: ['cleaning_areas', activeOnly],
    queryFn: async () => {
      let q = supabase.from('cleaning_areas').select('*').order('sort_order').order('name');
      if (activeOnly) q = q.eq('is_active', true);
      const { data, error } = await q;
      if (error) throw error;
      return data as CleaningArea[];
    },
  });
}

export function useAddCleaningArea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; sort_order?: number }) => {
      const { data, error } = await supabase
        .from('cleaning_areas')
        .insert({ name: payload.name.trim(), sort_order: payload.sort_order ?? 0 })
        .select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cleaning_areas'] });
      toast({ title: 'Area added' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}

export function useUpdateCleaningArea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CleaningArea> & { id: string }) => {
      const { data, error } = await supabase
        .from('cleaning_areas').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cleaning_areas'] });
      toast({ title: 'Area updated' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}

export function useDeleteCleaningArea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('cleaning_areas').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cleaning_areas'] });
      toast({ title: 'Area removed' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}
