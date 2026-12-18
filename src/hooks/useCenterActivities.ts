import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type CenterActivity = {
  id: string;
  activity_type: string;
  date: string;
  topic: string;
  instructor: string;
  attendees_count: number;
  duration_minutes: number | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
};

export type CenterActivityInsert = Omit<CenterActivity, 'id' | 'created_at'>;

export function useCenterActivities() {
  return useQuery({
    queryKey: ['center_activities'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('center_activities')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return data as CenterActivity[];
    },
  });
}

export function useAddCenterActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (activity: Partial<CenterActivityInsert>) => {
      const { data, error } = await supabase.from('center_activities').insert(activity as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['center_activities'] });
      toast({ title: 'Activity added successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding activity', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteCenterActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('center_activities').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['center_activities'] });
      toast({ title: 'Activity deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting activity', description: e.message, variant: 'destructive' });
    },
  });
}
