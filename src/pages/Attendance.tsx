import { useState, useMemo } from 'react';
import { Check, X, Clock, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useStudents } from '@/hooks/useStudents';
import { useAttendance, useSaveAttendance } from '@/hooks/useAttendance';
import { useAuth } from '@/contexts/AuthContext';
import { classLevels } from '@/data/mock';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

type Status = 'present' | 'absent' | 'late';

export default function Attendance() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selectedClass, setSelectedClass] = useState('Grade 1');
  const [selectedProgram, setSelectedProgram] = useState('academy');
  const [attendance, setAttendance] = useState<Record<string, Status | null>>({});
  const [initialized, setInitialized] = useState(false);

  const { user } = useAuth();
  const { data: allStudents = [], isLoading: studentsLoading } = useStudents();
  const { data: existingRecords = [], isLoading: attLoading } = useAttendance(date, selectedClass, selectedProgram);
  const saveMutation = useSaveAttendance();

  const filteredStudents = useMemo(() =>
    allStudents.filter(s =>
      s.class_level === selectedClass &&
      s.programs.includes(selectedProgram) &&
      s.status === 'active'
    ), [allStudents, selectedClass, selectedProgram]
  );

  // Initialize attendance state from existing records
  useMemo(() => {
    if (!attLoading && existingRecords) {
      const map: Record<string, Status | null> = {};
      existingRecords.forEach(r => {
        map[r.student_id] = r.status as Status;
      });
      setAttendance(map);
      setInitialized(true);
    }
  }, [existingRecords, attLoading, date, selectedClass, selectedProgram]);

  const isLoading = studentsLoading || attLoading;

  const toggleStatus = (id: string) => {
    const order: (Status | null)[] = [null, 'present', 'absent', 'late'];
    const current = attendance[id] ?? null;
    const nextIdx = (order.indexOf(current) + 1) % order.length;
    setAttendance({ ...attendance, [id]: order[nextIdx] });
  };

  const markAll = (status: Status | null) => {
    const newAtt: Record<string, Status | null> = { ...attendance };
    filteredStudents.forEach(s => { newAtt[s.id] = status; });
    setAttendance(newAtt);
  };

  const handleSave = () => {
    const records = filteredStudents
      .filter(s => attendance[s.id])
      .map(s => ({
        student_id: s.id,
        date,
        class_level: selectedClass,
        program: selectedProgram,
        status: attendance[s.id]!,
        marked_by: user?.id ?? null,
      }));
    saveMutation.mutate(records);
  };

  const markedCount = filteredStudents.filter(s => attendance[s.id]).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Attendance</h1>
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
          {saveMutation.isPending ? 'Saving...' : `Save (${markedCount}/${filteredStudents.length})`}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-[160px]" />
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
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

      {/* Attendance List */}
      <div className="grid gap-2">
        {isLoading && Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}

        {!isLoading && filteredStudents.map((s) => {
          const status = attendance[s.id] ?? null;
          return (
            <div
              key={s.id}
              onClick={() => toggleStatus(s.id)}
              className={`bg-card rounded-xl p-4 flex items-center gap-4 cursor-pointer transition-all shadow-card select-none ${
                status === 'present' ? 'ring-2 ring-success/40' :
                status === 'absent' ? 'ring-2 ring-destructive/40' :
                status === 'late' ? 'ring-2 ring-warning/40' : ''
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                status === 'present' ? 'bg-success text-success-foreground' :
                status === 'absent' ? 'bg-destructive text-destructive-foreground' :
                status === 'late' ? 'bg-warning text-warning-foreground' :
                'bg-muted text-muted-foreground'
              }`}>
                {status === 'present' ? <Check className="w-5 h-5" /> :
                 status === 'absent' ? <X className="w-5 h-5" /> :
                 status === 'late' ? <Clock className="w-5 h-5" /> :
                 <span className="text-xs font-bold">{s.full_name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span>}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{s.full_name}</p>
                <p className="text-xs text-muted-foreground">{s.student_code} · s/o {s.father_name}</p>
              </div>
              {status && (
                <Badge variant="secondary" className={`text-[10px] ${
                  status === 'present' ? 'bg-success/10 text-success' :
                  status === 'absent' ? 'bg-destructive/10 text-destructive' :
                  'bg-warning/10 text-warning'
                }`}>
                  {status}
                </Badge>
              )}
            </div>
          );
        })}

        {!isLoading && filteredStudents.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No active students found for this class and program.
          </div>
        )}
      </div>
    </div>
  );
}
