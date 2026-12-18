import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useStudentReport(studentId?: string, dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: ['student_report', studentId, dateFrom, dateTo],
    enabled: !!studentId,
    queryFn: async () => {
      const [attendance, dailyLogs, outcomes, hifz, nazra, seerat, bookLogs] = await Promise.all([
        supabase
          .from('attendance')
          .select('*')
          .eq('student_id', studentId!)
          .gte('date', dateFrom || '2000-01-01')
          .lte('date', dateTo || '2099-12-31')
          .order('date', { ascending: false }),
        supabase
          .from('daily_logs')
          .select('*, teachers(name)')
          .eq('student_id', studentId!)
          .gte('date', dateFrom || '2000-01-01')
          .lte('date', dateTo || '2099-12-31')
          .order('date', { ascending: false }),
        supabase
          .from('student_outcome_assessments')
          .select('*, learning_outcomes(subject, class_level, outcome_text)')
          .eq('student_id', studentId!),
        supabase
          .from('hifz_tracking')
          .select('*, teachers(name)')
          .eq('student_id', studentId!)
          .order('created_at', { ascending: false }),
        supabase
          .from('nazra_tracking')
          .select('*, teachers(name)')
          .eq('student_id', studentId!)
          .order('date', { ascending: false }),
        supabase
          .from('seerat_progress')
          .select('*, teachers(name)')
          .eq('student_id', studentId!)
          .order('created_at', { ascending: false }),
        supabase
          .from('book_reading_logs')
          .select('*, books_catalog(title, author)')
          .eq('student_id', studentId!),
      ]);

      if (attendance.error) throw attendance.error;
      if (dailyLogs.error) throw dailyLogs.error;
      if (outcomes.error) throw outcomes.error;
      if (hifz.error) throw hifz.error;
      if (nazra.error) throw nazra.error;
      if (seerat.error) throw seerat.error;
      if (bookLogs.error) throw bookLogs.error;

      return {
        attendance: attendance.data,
        dailyLogs: dailyLogs.data,
        outcomes: outcomes.data,
        hifz: hifz.data,
        nazra: nazra.data,
        seerat: seerat.data,
        bookLogs: bookLogs.data,
      };
    },
  });
}
