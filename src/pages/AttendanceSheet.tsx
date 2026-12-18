import { useState, useMemo } from 'react';
import { Printer, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useStudents } from '@/hooks/useStudents';
import { useAttendanceSheet } from '@/hooks/useAttendanceSheet';
import { useAuth } from '@/contexts/AuthContext';
import { classLevels } from '@/data/mock';

type Status = 'present' | 'absent' | 'late';

const STATUS_LETTER: Record<Status, string> = {
  present: 'P',
  absent: 'A',
  late: 'L',
};

const STATUS_CLASS: Record<Status, string> = {
  present: 'bg-success/15 text-success',
  absent: 'bg-destructive/15 text-destructive',
  late: 'bg-warning/15 text-warning',
};

function getMonthRange(year: number, month0: number) {
  const start = new Date(year, month0, 1);
  const end = new Date(year, month0 + 1, 0);
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return { start: fmt(start), end: fmt(end), days: end.getDate() };
}

export default function AttendanceSheet() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedClass, setSelectedClass] = useState('Grade 1');
  const [selectedProgram, setSelectedProgram] = useState('academy');

  const { user } = useAuth();
  const { start, end, days } = useMemo(() => getMonthRange(year, month), [year, month]);
  const { data: allStudents = [], isLoading: studentsLoading } = useStudents();
  const { data: records = [], isLoading: attLoading } = useAttendanceSheet(start, end, selectedClass, selectedProgram);

  const filteredStudents = useMemo(
    () =>
      allStudents.filter(
        (s) =>
          s.class_level === selectedClass &&
          s.programs.includes(selectedProgram) &&
          s.status === 'active',
      ),
    [allStudents, selectedClass, selectedProgram],
  );

  // Build lookup: studentId -> day(1..N) -> status
  const grid = useMemo(() => {
    const map: Record<string, Record<number, Status>> = {};
    records.forEach((r) => {
      const day = parseInt(r.date.split('-')[2], 10);
      if (!map[r.student_id]) map[r.student_id] = {};
      map[r.student_id][day] = r.status as Status;
    });
    return map;
  }, [records]);

  const dayNumbers = useMemo(() => Array.from({ length: days }, (_, i) => i + 1), [days]);

  // Per-student totals
  const totals = useMemo(() => {
    const t: Record<string, { p: number; a: number; l: number }> = {};
    filteredStudents.forEach((s) => {
      const row = grid[s.id] || {};
      let p = 0, a = 0, l = 0;
      Object.values(row).forEach((st) => {
        if (st === 'present') p++;
        else if (st === 'absent') a++;
        else if (st === 'late') l++;
      });
      t[s.id] = { p, a, l };
    });
    return t;
  }, [filteredStudents, grid]);

  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-PK', { month: 'long', year: 'numeric' });
  const isLoading = studentsLoading || attLoading;

  const handlePrint = () => {
    const printedDate = new Date().toLocaleString('en-PK', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

    const headDays = dayNumbers
      .map((d) => {
        const dow = new Date(year, month, d).toLocaleDateString('en-PK', { weekday: 'short' })[0];
        return `<th>${d}<br/><span style="font-weight:400;font-size:8px;color:#666">${dow}</span></th>`;
      })
      .join('');

    const rows = filteredStudents.map((s, idx) => {
      const row = grid[s.id] || {};
      const cells = dayNumbers
        .map((d) => {
          const st = row[d];
          const letter = st ? STATUS_LETTER[st] : '';
          const color =
            st === 'present' ? '#0a6b3a' :
            st === 'absent' ? '#b3261e' :
            st === 'late' ? '#a16207' : '#222';
          return `<td style="text-align:center;color:${color};font-weight:600">${letter}</td>`;
        })
        .join('');
      const t = totals[s.id];
      return `<tr>
        <td style="text-align:center">${idx + 1}</td>
        <td>${escapeHtml(s.full_name)}</td>
        <td>${escapeHtml(s.student_code)}</td>
        ${cells}
        <td style="text-align:center;color:#0a6b3a;font-weight:700">${t.p}</td>
        <td style="text-align:center;color:#b3261e;font-weight:700">${t.a}</td>
        <td style="text-align:center;color:#a16207;font-weight:700">${t.l}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><title>Attendance Sheet</title>
      <style>
        *{box-sizing:border-box}
        body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:14px;margin:0}
        h1{font-size:18px;margin:0 0 2px 0;color:#0a6b3a}
        h2{font-size:13px;margin:0 0 4px 0;font-weight:600}
        .meta{color:#555;font-size:11px;margin-bottom:10px;border-bottom:2px solid #0a6b3a;padding-bottom:6px;display:flex;justify-content:space-between}
        table{width:100%;border-collapse:collapse;font-size:9px;table-layout:fixed}
        th,td{border:1px solid #bbb;padding:3px 2px}
        th{background:#f0f0f0;text-align:center;font-size:9px}
        .legend{margin-top:8px;font-size:10px;color:#555}
        .footer{margin-top:14px;font-size:9px;color:#888;border-top:1px solid #ddd;padding-top:6px;display:flex;justify-content:space-between}
        @page{size:A4 landscape;margin:8mm}
        @media print{body{padding:0}}
      </style></head><body>
      <h1>Hidayah Education Academy</h1>
      <h2>Student Attendance Sheet — ${escapeHtml(selectedClass)} (${escapeHtml(selectedProgram)})</h2>
      <div class="meta"><span>Month: ${escapeHtml(monthLabel)}</span><span>${filteredStudents.length} students</span></div>
      <table>
        <thead><tr>
          <th style="width:24px">#</th>
          <th style="width:130px;text-align:left">Student</th>
          <th style="width:60px">Code</th>
          ${headDays}
          <th style="width:24px;background:#dcfce7">P</th>
          <th style="width:24px;background:#fee2e2">A</th>
          <th style="width:24px;background:#fef3c7">L</th>
        </tr></thead>
        <tbody>${rows || `<tr><td colspan="${dayNumbers.length + 6}" style="text-align:center;padding:18px;color:#888">No students</td></tr>`}</tbody>
      </table>
      <div class="legend"><b>Legend:</b> P = Present, A = Absent, L = Late · Blank = Not marked</div>
      <div class="footer"><span>Printed: ${escapeHtml(printedDate)}</span><span>By: ${escapeHtml(user?.email || 'System')}</span></div>
      </body></html>`;

    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 200);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Attendance Sheet</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5" />
            {monthLabel} · {selectedClass} · {selectedProgram}
          </p>
        </div>
        <Button
          onClick={handlePrint}
          disabled={filteredStudents.length === 0}
          className="gradient-primary text-primary-foreground gap-2"
        >
          <Printer className="w-4 h-4" />
          Print Sheet
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Select value={String(month)} onValueChange={(v) => setMonth(parseInt(v, 10))}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Array.from({ length: 12 }, (_, i) => (
              <SelectItem key={i} value={String(i)}>
                {new Date(2000, i, 1).toLocaleDateString('en-PK', { month: 'long' })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="number"
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value, 10) || today.getFullYear())}
          className="w-[100px]"
          min={2020}
          max={2100}
        />
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {classLevels.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={selectedProgram} onValueChange={setSelectedProgram}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="academy">Academy</SelectItem>
            <SelectItem value="tarbiyah">Tarbiyah</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="px-2 py-1 rounded bg-success/15 text-success font-medium">P = Present</span>
        <span className="px-2 py-1 rounded bg-destructive/15 text-destructive font-medium">A = Absent</span>
        <span className="px-2 py-1 rounded bg-warning/15 text-warning font-medium">L = Late</span>
        <span className="px-2 py-1 rounded bg-muted text-muted-foreground">Blank = Not marked</span>
      </div>

      {/* Sheet */}
      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No active students found for this class and program.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-muted/50 sticky top-0">
                  <th className="p-2 text-center border-b border-border w-10">#</th>
                  <th className="p-2 text-left border-b border-border min-w-[160px] sticky left-0 bg-muted/50">Student</th>
                  {dayNumbers.map((d) => {
                    const dow = new Date(year, month, d).toLocaleDateString('en-PK', { weekday: 'short' });
                    const isWeekend = dow === 'Sun' || dow === 'Sat';
                    return (
                      <th
                        key={d}
                        className={`p-1 text-center border-b border-border w-8 ${isWeekend ? 'bg-muted text-muted-foreground' : ''}`}
                      >
                        <div className="font-semibold">{d}</div>
                        <div className="text-[9px] font-normal text-muted-foreground">{dow[0]}</div>
                      </th>
                    );
                  })}
                  <th className="p-2 text-center border-b border-border w-10 bg-success/10 text-success">P</th>
                  <th className="p-2 text-center border-b border-border w-10 bg-destructive/10 text-destructive">A</th>
                  <th className="p-2 text-center border-b border-border w-10 bg-warning/10 text-warning">L</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s, idx) => {
                  const row = grid[s.id] || {};
                  const t = totals[s.id];
                  return (
                    <tr key={s.id} className="hover:bg-muted/30">
                      <td className="p-2 text-center border-b border-border text-muted-foreground">{idx + 1}</td>
                      <td className="p-2 border-b border-border sticky left-0 bg-card">
                        <div className="font-medium">{s.full_name}</div>
                        <div className="text-[10px] text-muted-foreground">{s.student_code}</div>
                      </td>
                      {dayNumbers.map((d) => {
                        const st = row[d];
                        return (
                          <td key={d} className="p-0 text-center border-b border-border">
                            {st ? (
                              <span className={`inline-flex items-center justify-center w-7 h-7 rounded text-[11px] font-bold ${STATUS_CLASS[st]}`}>
                                {STATUS_LETTER[st]}
                              </span>
                            ) : (
                              <span className="text-muted-foreground/40">·</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="p-2 text-center border-b border-border font-semibold text-success">{t.p}</td>
                      <td className="p-2 text-center border-b border-border font-semibold text-destructive">{t.a}</td>
                      <td className="p-2 text-center border-b border-border font-semibold text-warning">{t.l}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function escapeHtml(v: unknown) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
