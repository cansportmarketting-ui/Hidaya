import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface LearningOutcome {
  id: string;
  subject: string;
  class_level: string;
  outcome_text: string;
  sort_order: number;
  created_at: string;
}

export interface StudentOutcomeAssessment {
  id: string;
  student_id: string;
  learning_outcome_id: string;
  achievement_level: string;
  term: string;
  assessed_by: string | null;
  assessed_date: string;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

export function useLearningOutcomes(subject?: string, classLevel?: string) {
  return useQuery({
    queryKey: ['learning_outcomes', subject, classLevel],
    queryFn: async () => {
      let q = supabase.from('learning_outcomes').select('*').order('sort_order');
      if (subject && subject !== 'all') q = q.eq('subject', subject);
      if (classLevel && classLevel !== 'all') q = q.eq('class_level', classLevel);
      const { data, error } = await q;
      if (error) throw error;
      return data as LearningOutcome[];
    },
  });
}

export function useAddLearningOutcome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (outcome: Omit<LearningOutcome, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('learning_outcomes')
        .insert(outcome)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['learning_outcomes'] });
      toast({ title: 'Learning outcome added' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateLearningOutcome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LearningOutcome> & { id: string }) => {
      const { data, error } = await supabase
        .from('learning_outcomes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['learning_outcomes'] });
      toast({ title: 'Learning outcome updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteLearningOutcome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('learning_outcomes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['learning_outcomes'] });
      toast({ title: 'Learning outcome deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useStudentOutcomeAssessments(studentId?: string, term?: string) {
  return useQuery({
    queryKey: ['student_outcome_assessments', studentId, term],
    enabled: !!studentId,
    queryFn: async () => {
      let q = supabase
        .from('student_outcome_assessments')
        .select('*, learning_outcomes(subject, class_level, outcome_text)')
        .eq('student_id', studentId!);
      if (term) q = q.eq('term', term);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
}

export function useUpsertOutcomeAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: {
      student_id: string;
      learning_outcome_id: string;
      achievement_level: string;
      term: string;
      assessed_by?: string | null;
      remarks?: string | null;
    }) => {
      const { data, error } = await supabase
        .from('student_outcome_assessments')
        .upsert(
          { ...record, assessed_date: new Date().toISOString().split('T')[0] },
          { onConflict: 'student_id,learning_outcome_id,term' }
        )
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student_outcome_assessments'] });
    },
    onError: (e: Error) => {
      toast({ title: 'Error saving assessment', description: e.message, variant: 'destructive' });
    },
  });
}
