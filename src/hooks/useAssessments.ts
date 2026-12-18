import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type Assessment = Tables<'academic_assessments'>;
export type AssessmentInsert = TablesInsert<'academic_assessments'>;
export type AssessmentUpdate = TablesUpdate<'academic_assessments'>;

export function useAssessments() {
  return useQuery({
    queryKey: ['academic_assessments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('academic_assessments')
        .select('*, students(full_name, student_code, class_level)')
        .order('date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (assessment: AssessmentInsert) => {
      const { data, error } = await supabase
        .from('academic_assessments')
        .insert(assessment)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['academic_assessments'] });
      toast({ title: 'Assessment added successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding assessment', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: AssessmentUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('academic_assessments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['academic_assessments'] });
      toast({ title: 'Assessment updated successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error updating assessment', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('academic_assessments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['academic_assessments'] });
      toast({ title: 'Assessment deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting assessment', description: e.message, variant: 'destructive' });
    },
  });
}
