import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type Feedback = Tables<'feedback'>;
export type FeedbackInsert = TablesInsert<'feedback'>;

export const FEEDBACK_CATEGORIES = [
  'Studies',
  'Teaching Quality',
  'Curriculum',
  'Facilities',
  'Discipline',
  'Tarbiyah Program',
  'Administration',
  'Other',
] as const;

export const FEEDBACK_PROGRAMS = [
  'Academy',
  'Tarbiyah',
  'Hifz',
  'Nazra',
  'Seerat',
  'Dua',
  'Hadees',
  'Book Reading',
  'RO Plant',
  'Center Activities',
] as const;

export const FEEDBACK_AFFILIATIONS = [
  'Parent / Guardian',
  'Student',
  'Teacher / Staff',
  'Community / Area Resident',
  'Other',
] as const;

export const FEEDBACK_STATUSES = ['new', 'in_review', 'resolved'] as const;

export const RATING_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Tawajjuh Talab',
  2: 'Behtri ki Gunjaish',
  3: 'Munasib',
  4: 'Behtar',
  5: 'Behtareen',
};
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export function useFeedback() {
  return useQuery({
    queryKey: ['feedback'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Feedback[];
    },
  });
}

export function useAddFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<FeedbackInsert, 'submitter_id'>) => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('feedback')
        .insert({ ...input, submitter_id: uid })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feedback'] });
      toast({ title: 'Feedback submitted', description: 'Thank you for your input.' });
    },
    onError: (e: Error) => {
      toast({ title: 'Could not submit feedback', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateFeedbackStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id, status, resolution_note,
    }: { id: string; status: FeedbackStatus; resolution_note?: string | null }) => {
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      const patch = {
        status,
        resolution_note: resolution_note ?? null,
        resolved_by: status === 'resolved' ? (uid ?? null) : null,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null,
      };
      const { data, error } = await supabase
        .from('feedback')
        .update(patch)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feedback'] });
      toast({ title: 'Feedback updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Update failed', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('feedback').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feedback'] });
      toast({ title: 'Feedback deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Delete failed', description: e.message, variant: 'destructive' });
    },
  });
}
