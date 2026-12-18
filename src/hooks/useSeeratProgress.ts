import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type SeeratRecord = Tables<'seerat_progress'>;
export type SeeratInsert = TablesInsert<'seerat_progress'>;
export type SeeratUpdate = TablesUpdate<'seerat_progress'>;

export function useSeeratRecords() {
  return useQuery({
    queryKey: ['seerat_progress'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('seerat_progress')
        .select('*, students(full_name, student_code, class_level), teachers(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddSeeratRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: SeeratInsert) => {
      const { data, error } = await supabase
        .from('seerat_progress')
        .insert(record)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seerat_progress'] });
      toast({ title: 'Seerat record added' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateSeeratRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: SeeratUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('seerat_progress')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seerat_progress'] });
      toast({ title: 'Seerat record updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteSeeratRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('seerat_progress').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seerat_progress'] });
      toast({ title: 'Seerat record deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}
