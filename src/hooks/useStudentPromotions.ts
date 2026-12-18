import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type StudentPromotion = Tables<'student_promotions'>;

export function useStudentPromotions(status?: string) {
  return useQuery({
    queryKey: ['student_promotions', status ?? 'all'],
    queryFn: async () => {
      let q = supabase.from('student_promotions').select('*').order('requested_at', { ascending: false });
      if (status && status !== 'all') q = q.eq('status', status);
      const { data, error } = await q;
      if (error) throw error;
      return data as StudentPromotion[];
    },
  });
}

export function useRequestPromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<TablesInsert<'student_promotions'>, 'requested_by'>) => {
      const { data: u } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from('student_promotions')
        .insert({ ...input, requested_by: u.user?.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student_promotions'] });
      toast({ title: 'Promotion requested', description: 'Awaiting admin approval.' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}

export function useApprovePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, student_id, to_class, to_section }: { id: string; student_id: string; to_class: string; to_section: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const { error: pErr } = await supabase
        .from('student_promotions')
        .update({ status: 'approved', approved_by: u.user?.id, approved_at: new Date().toISOString() })
        .eq('id', id);
      if (pErr) throw pErr;
      const { error: sErr } = await supabase
        .from('students')
        .update({ class_level: to_class, section: to_section })
        .eq('id', student_id);
      if (sErr) throw sErr;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student_promotions'] });
      qc.invalidateQueries({ queryKey: ['students'] });
      toast({ title: 'Promotion approved', description: 'Student class updated.' });
    },
    onError: (e: Error) => toast({ title: 'Error approving', description: e.message, variant: 'destructive' }),
  });
}

export function useRejectPromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('student_promotions')
        .update({ status: 'rejected', approved_by: u.user?.id, approved_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student_promotions'] });
      toast({ title: 'Promotion rejected' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}

export function useDeletePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('student_promotions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student_promotions'] });
      toast({ title: 'Promotion deleted' });
    },
  });
}
