import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type NazraRecord = Tables<'nazra_tracking'>;
export type NazraInsert = TablesInsert<'nazra_tracking'>;
export type NazraUpdate = TablesUpdate<'nazra_tracking'>;

export function useNazraRecords() {
  return useQuery({
    queryKey: ['nazra_tracking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nazra_tracking')
        .select('*, students(full_name, student_code, class_level), teachers(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddNazraRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: NazraInsert) => {
      const { data, error } = await supabase.from('nazra_tracking').insert(record).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['nazra_tracking'] }); toast({ title: 'Nazra record added' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}

export function useUpdateNazraRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: NazraUpdate & { id: string }) => {
      const { data, error } = await supabase.from('nazra_tracking').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['nazra_tracking'] }); toast({ title: 'Nazra record updated' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}

export function useDeleteNazraRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('nazra_tracking').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['nazra_tracking'] }); toast({ title: 'Nazra record deleted' }); },
    onError: (e: Error) => { toast({ title: 'Error', description: e.message, variant: 'destructive' }); },
  });
}
