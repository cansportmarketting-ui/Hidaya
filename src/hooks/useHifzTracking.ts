import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type HifzRecord = Tables<'hifz_tracking'>;
export type HifzInsert = TablesInsert<'hifz_tracking'>;
export type HifzUpdate = TablesUpdate<'hifz_tracking'>;

export function useHifzRecords() {
  return useQuery({
    queryKey: ['hifz_tracking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hifz_tracking')
        .select('*, students(full_name, student_code, class_level), teachers(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddHifzRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: HifzInsert) => {
      const { data, error } = await supabase
        .from('hifz_tracking')
        .insert(record)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hifz_tracking'] });
      toast({ title: 'Hifz record added' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateHifzRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: HifzUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('hifz_tracking')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hifz_tracking'] });
      toast({ title: 'Hifz record updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteHifzRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('hifz_tracking').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hifz_tracking'] });
      toast({ title: 'Hifz record deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}
