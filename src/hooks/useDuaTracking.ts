import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type DuaRecord = Tables<'dua_tracking'>;
export type DuaInsert = TablesInsert<'dua_tracking'>;
export type DuaUpdate = TablesUpdate<'dua_tracking'>;

export function useDuaRecords() {
  return useQuery({
    queryKey: ['dua_tracking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dua_tracking')
        .select('*, students(full_name, student_code, class_level), teachers(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddDuaRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: DuaInsert) => {
      const { data, error } = await supabase.from('dua_tracking').insert(record).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dua_tracking'] }); toast({ title: 'Dua record added' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}

export function useUpdateDuaRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: DuaUpdate & { id: string }) => {
      const { data, error } = await supabase.from('dua_tracking').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dua_tracking'] }); toast({ title: 'Dua record updated' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}

export function useDeleteDuaRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('dua_tracking').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dua_tracking'] }); toast({ title: 'Dua record deleted' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}
