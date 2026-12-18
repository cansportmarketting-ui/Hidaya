import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type DailyLog = Tables<'daily_logs'>;
export type DailyLogInsert = TablesInsert<'daily_logs'>;
export type DailyLogUpdate = TablesUpdate<'daily_logs'>;

export function useDailyLogs() {
  return useQuery({
    queryKey: ['daily_logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_logs')
        .select('*, students(full_name, student_code), teachers(name)')
        .order('date', { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
}

export function useAddDailyLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (log: DailyLogInsert) => {
      const { data, error } = await supabase
        .from('daily_logs')
        .insert(log)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['daily_logs'] });
      toast({ title: 'Log entry added successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding log', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteDailyLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('daily_logs').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['daily_logs'] });
      toast({ title: 'Log entry deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting log', description: e.message, variant: 'destructive' });
    },
  });
}
