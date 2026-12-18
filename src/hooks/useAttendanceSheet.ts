import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';

export type AttendanceRecord = Tables<'attendance'>;

export function useAttendanceSheet(
  startDate: string,
  endDate: string,
  classLevel: string,
  program: string,
) {
  return useQuery({
    queryKey: ['attendance-sheet', startDate, endDate, classLevel, program],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('program', program)
        .eq('class_level', classLevel)
        .gte('date', startDate)
        .lte('date', endDate);
      if (error) throw error;
      return data as AttendanceRecord[];
    },
  });
}
