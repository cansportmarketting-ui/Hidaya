import { useState, useMemo } from 'react';
import { Check, X, Clock, Save, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useTeachers } from '@/hooks/useTeachers';
import { useStaffAttendance, useSaveStaffAttendance } from '@/hooks/useStaffAttendance';
import { useAuth } from '@/contexts/AuthContext';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

type Status = 'present' | 'absent' | 'late' | 'leave';

export default function StaffAttendance() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selectedProgram, setSelectedProgram] = useState('academy');
  const [attendance, setAttendance] = useState<Record<string, Status | null>>({});

  const { user } = useAuth();
  const { data: allTeachers = [], isLoading: teachersLoading } = useTeachers();
  const { data: existingRecords = [], isLoading: attLoading } = useStaffAttendance(date, selectedProgram);
  const saveMutation = useSaveStaffAttendance();

  const filteredTeachers = useMemo(() =>
    allTeachers.filter(t =>
      t.programs.includes(selectedProgram) &&
      t.status === 'active'
    ), [allTeachers, selectedProgram]
  );

  // Initialize attendance state from existing records
  useMemo(() => {
    if (!attLoading && existingRecords) {
      const map: Record<string, Status | null> = {};
      existingRecords.forEach(r => {
        map[r.teacher_id] = r.status as Status;
      });
      setAttendance(map);
    }
  }, [existingRecords, attLoading, date, selectedProgram]);

  const isLoading = teachersLoading || attLoading;

  const toggleStatus = (id: string) => {
    const order: (Status | null)[] = [null, 'present', 'absent', 'late', 'leave'];
    const current = attendance[id] ?? null;
    const nextIdx = (order.indexOf(current) + 1) % order.length;
    setAttendance({ ...attendance, [id]: order[nextIdx] });
  };

  const markAll = (status: Status | null) => {
    const newAtt: Record<string, Status | null> = { ...attendance };
    filteredTeachers.forEach(t => { newAtt[t.id] = status; });
    setAttendance(newAtt);
  };

  const handleSave = () => {
    const records = filteredTeachers
      .filter(t => attendance[t.id])
      .map(t => ({
        teacher_id: t.id,
        date,
        program: selectedProgram,
        status: attendance[t.id]!,
        marked_by: user?.id ?? null,
      }));
    saveMutation.mutate(records);
  };

  const markedCount = filteredTeachers.filter(t => attendance[t.id]).length;

  const statusConfig: Record<Status, { bg: string; text: string; icon: React.ReactNode }> = {
    present: { bg: 'bg-success text-success-foreground', text: 'bg-success/10 text-success', icon: <Check className="w-5 h-5" /> },
    absent: { bg: 'bg-destructive text-destructive-foreground', text: 'bg-destructive/10 text-destructive', icon: <X className="w-5 h-5" /> },
    late: { bg: 'bg-warning text-warning-foreground', text: 'bg-warning/10 text-warning', icon: <Clock className="w-5 h-5" /> },
    leave: { bg: 'bg-blue-500 text-white', text: 'bg-blue-500/10 text-blue-600', icon: <Calendar className="w-5 h-5" /> },
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Staff Attendance</h1>
          <p className="text-sm text-muted-foreground">
            {new Date(date + 'T00:00:00').toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Button
          className="gradient-primary text-primary-foreground gap-2"
          disabled={markedCount === 0 || saveMutation.isPending}
          onClick={handleSave}
        >
          <Save className="w-4 h-4" />
          {saveMutation.isPending ? 'Saving...' : `Save (${markedCount}/${filteredTeachers.length})`}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-[160px]" />
        <Select value={selectedProgram} onValueChange={setSelectedProgram}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="academy">Academy</SelectItem>
            <SelectItem value="tarbiyah">Tarbiyah</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2 ml-auto">
          <Button variant="outline" size="sm" onClick={() => markAll('present')} className="text-xs">All Present</Button>
          <Button variant="outline" size="sm" onClick={() => markAll(null)} className="text-xs">Reset</Button>
        </div>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap gap-2">
        {(['present', 'absent', 'late', 'leave'] as Status[]).map(s => (
          <Badge key={s} variant="secondary" className={`text-[10px] ${statusConfig[s].text}`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Badge>
        ))}
        <span className="text-xs text-muted-foreground ml-2">Tap to cycle status</span>
      </div>

      {/* Attendance List */}
      <div className="grid gap-2">
        {isLoading && Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}

        {!isLoading && filteredTeachers.map((t) => {
          const status = attendance[t.id] ?? null;
          const config = status ? statusConfig[status] : null;
          return (
            <div
              key={t.id}
              onClick={() => toggleStatus(t.id)}
              className={`bg-card rounded-xl p-4 flex items-center gap-4 cursor-pointer transition-all shadow-card select-none ${
                status === 'present' ? 'ring-2 ring-success/40' :
                status === 'absent' ? 'ring-2 ring-destructive/40' :
                status === 'late' ? 'ring-2 ring-warning/40' :
                status === 'leave' ? 'ring-2 ring-blue-500/40' : ''
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                config ? config.bg : 'bg-muted text-muted-foreground'
              }`}>
                {config ? config.icon :
                  <span className="text-xs font-bold">{t.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span>}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{t.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t.subjects.join(', ') || 'No subjects'} · {t.programs.join(', ')}
                </p>
              </div>
              {status && (
                <Badge variant="secondary" className={`text-[10px] ${config!.text}`}>
                  {status}
                </Badge>
              )}
            </div>
          );
        })}

        {!isLoading && filteredTeachers.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No active teachers found for this program.
          </div>
        )}
      </div>
    </div>
  );
}
