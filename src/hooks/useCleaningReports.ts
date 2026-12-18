import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type CleaningReport = {
  id: string;
  date: string;
  area: string;
  cleaned_by: string;
  status: string;
  remarks: string | null;
  inspected_by: string | null;
  created_by: string | null;
  created_at: string;
};

export type CleaningReportInsert = Omit<CleaningReport, 'id' | 'created_at'>;

export function useCleaningReports() {
  return useQuery({
    queryKey: ['cleaning_reports'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cleaning_reports')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return data as CleaningReport[];
    },
  });
}

export function useAddCleaningReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (report: Partial<CleaningReportInsert>) => {
      const { data, error } = await supabase.from('cleaning_reports').insert(report as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cleaning_reports'] });
      toast({ title: 'Cleaning report added' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding report', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateCleaningReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CleaningReport> & { id: string }) => {
      const { data, error } = await supabase.from('cleaning_reports').update(updates as any).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cleaning_reports'] });
      toast({ title: 'Report updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error updating report', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteCleaningReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('cleaning_reports').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cleaning_reports'] });
      toast({ title: 'Report deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting report', description: e.message, variant: 'destructive' });
    },
  });
}
