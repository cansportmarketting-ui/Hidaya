import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type HadeesRecord = Tables<'hadees_tracking'>;
export type HadeesInsert = TablesInsert<'hadees_tracking'>;
export type HadeesUpdate = TablesUpdate<'hadees_tracking'>;

export function useHadeesRecords() {
  return useQuery({
    queryKey: ['hadees_tracking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hadees_tracking')
        .select('*, students(full_name, student_code, class_level), teachers(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddHadeesRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: HadeesInsert) => {
      const { data, error } = await supabase.from('hadees_tracking').insert(record).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['hadees_tracking'] }); toast({ title: 'Hadees record added' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}

export function useUpdateHadeesRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: HadeesUpdate & { id: string }) => {
      const { data, error } = await supabase.from('hadees_tracking').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['hadees_tracking'] }); toast({ title: 'Hadees record updated' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}

export function useDeleteHadeesRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('hadees_tracking').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['hadees_tracking'] }); toast({ title: 'Hadees record deleted' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}
