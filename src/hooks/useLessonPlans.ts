import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type LessonPlan = Tables<'lesson_plans'>;
export type LessonPlanInsert = TablesInsert<'lesson_plans'>;
export type LessonPlanUpdate = TablesUpdate<'lesson_plans'>;

export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function useLessonPlans(weekStart: string, classLevel?: string, subject?: string, teacherId?: string) {
  return useQuery({
    queryKey: ['lesson_plans', weekStart, classLevel, subject, teacherId],
    queryFn: async () => {
      let q = supabase.from('lesson_plans').select('*').eq('week_start_date', weekStart);
      if (classLevel && classLevel !== 'all') q = q.eq('class_level', classLevel);
      if (subject && subject !== 'all') q = q.eq('subject', subject);
      if (teacherId && teacherId !== 'all') q = q.eq('teacher_id', teacherId);
      const { data, error } = await q;
      if (error) throw error;
      return data as LessonPlan[];
    },
  });
}

export function useUpsertLessonPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (plan: LessonPlanInsert & { id?: string }) => {
      if (plan.id) {
        const { id, ...rest } = plan;
        const { data, error } = await supabase
          .from('lesson_plans').update(rest).eq('id', id).select().single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase
        .from('lesson_plans').insert(plan).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lesson_plans'] });
      toast({ title: 'Lesson plan saved' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteLessonPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lesson_plans').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lesson_plans'] });
      toast({ title: 'Lesson plan deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    },
  });
}
