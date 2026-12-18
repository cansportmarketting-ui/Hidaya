import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type AttendanceRecord = Tables<'attendance'>;
export type AttendanceInsert = TablesInsert<'attendance'>;

export function useAttendance(date: string, classLevel: string, program: string) {
  return useQuery({
    queryKey: ['attendance', date, classLevel, program],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', date)
        .eq('program', program)
        .eq('class_level', classLevel);
      if (error) throw error;
      return data as AttendanceRecord[];
    },
  });
}

export function useSaveAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (records: AttendanceInsert[]) => {
      // Upsert: delete existing for this date/class/program, then insert
      if (records.length === 0) return;
      const { date, program } = records[0];
      const studentIds = records.map(r => r.student_id);

      // Delete existing records for these students on this date/program
      // (class_level intentionally omitted — unique key is date+student+program,
      // and promoted students may have rows under their previous class_level)
      const { error: delError } = await supabase
        .from('attendance')
        .delete()
        .eq('date', date!)
        .eq('program', program!)
        .in('student_id', studentIds);
      if (delError) throw delError;

      const { error } = await supabase.from('attendance').insert(records);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['attendance'] });
      toast({ title: 'Attendance saved successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error saving attendance', description: e.message, variant: 'destructive' });
    },
  });
}
