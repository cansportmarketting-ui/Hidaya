import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type StaffAttendanceRecord = {
  id: string;
  teacher_id: string;
  date: string;
  status: string;
  program: string;
  remarks: string | null;
  marked_by: string | null;
  created_at: string;
};

export type StaffAttendanceInsert = {
  teacher_id: string;
  date: string;
  status: string;
  program: string;
  remarks?: string | null;
  marked_by?: string | null;
};

export function useStaffAttendance(date: string, program: string) {
  return useQuery({
    queryKey: ['staff_attendance', date, program],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('staff_attendance')
        .select('*')
        .eq('date', date)
        .eq('program', program);
      if (error) throw error;
      return data as StaffAttendanceRecord[];
    },
  });
}

export function useSaveStaffAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (records: StaffAttendanceInsert[]) => {
      if (records.length === 0) return;
      const { date, program } = records[0];
      const teacherIds = records.map(r => r.teacher_id);

      const { error: delError } = await supabase
        .from('staff_attendance')
        .delete()
        .eq('date', date)
        .eq('program', program)
        .in('teacher_id', teacherIds);
      if (delError) throw delError;

      const { error } = await supabase.from('staff_attendance').insert(records);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['staff_attendance'] });
      toast({ title: 'Staff attendance saved successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error saving staff attendance', description: e.message, variant: 'destructive' });
    },
  });
}
