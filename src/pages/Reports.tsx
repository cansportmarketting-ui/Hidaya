import { useState, useCallback } from 'react';
import { Search, FileDown, Printer, FileSpreadsheet } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { useStudents } from '@/hooks/useStudents';
import { useStudentReport } from '@/hooks/useStudentReport';

export default function Reports() {
  const [studentId, setStudentId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  const { data: students = [] } = useStudents();
  const activeStudents = students.filter(s => s.status === 'active');
  const selectedStudent = students.find(s => s.id === studentId);

  const filteredStudents = activeStudents.filter(s =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_code.toLowerCase().includes(search.toLowerCase())
  );

  const { data: report, isLoading } = useStudentReport(
    studentId || undefined,
    dateFrom || undefined,
    dateTo || undefined
  );

  // Attendance summary
  const attendanceSummary = report?.attendance ? {
    total: report.attendance.length,
    present: report.attendance.filter(a => a.status === 'present').length,
    absent: report.attendance.filter(a => a.status === 'absent').length,
    late: report.attendance.filter(a => a.status === 'late').length,
    leave: report.attendance.filter(a => a.status === 'leave').length,
  } : null;

  const handlePrint = useCallback(() => {
    if (!selectedStudent || !report) return;
    const w = window.open('', '_blank');
    if (!w) return;

    const outcomesBySubject: Record<string, any[]> = {};
    (report.outcomes || []).forEach((o: any) => {
      const sub = o.learning_outcomes?.subject || 'Unknown';
      if (!outcomesBySubject[sub]) outcomesBySubject[sub] = [];
      outcomesBySubject[sub].push(o);
    });

    w.document.write(`<!DOCTYPE html><html><head><title>Student Report - ${selectedStudent.full_name}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 20px; color: #333; font-size: 12px; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      h2 { font-size: 14px; margin-top: 20px; border-bottom: 2px solid #2563eb; padding-bottom: 4px; color: #1e40af; }
      h3 { font-size: 12px; margin-top: 12px; color: #4b5563; }
      .meta { color: #6b7280; font-size: 11px; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; }
      th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
      th { background: #eff6ff; font-weight: 600; }
      .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600; }
      .badge-present { background: #dcfce7; color: #166534; }
      .badge-absent { background: #fee2e2; color: #991b1b; }
      .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px; }
      .summary-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; text-align: center; }
      .summary-card .num { font-size: 20px; font-weight: 700; color: #1e40af; }
      .summary-card .lbl { font-size: 10px; color: #6b7280; }
      @media print { body { padding: 0; } }
    </style></head><body>
    <h1>${selectedStudent.full_name}</h1>
    <p class="meta">${selectedStudent.student_code} · Class ${selectedStudent.class_level} · ${selectedStudent.section} · Father: ${selectedStudent.father_name}</p>
    ${dateFrom || dateTo ? `<p class="meta">Period: ${dateFrom || 'Start'} to ${dateTo || 'Present'}</p>` : ''}

    <h2>Attendance Summary</h2>
    ${attendanceSummary ? `
    <div class="summary-grid">
      <div class="summary-card"><div class="num">${attendanceSummary.total}</div><div class="lbl">Total Days</div></div>
      <div class="summary-card"><div class="num" style="color:#166534">${attendanceSummary.present}</div><div class="lbl">Present</div></div>
      <div class="summary-card"><div class="num" style="color:#991b1b">${attendanceSummary.absent}</div><div class="lbl">Absent</div></div>
      <div class="summary-card"><div class="num" style="color:#b45309">${attendanceSummary.late + attendanceSummary.leave}</div><div class="lbl">Late / Leave</div></div>
    </div>` : '<p>No attendance data.</p>'}

    <h2>Daily Logs</h2>
    ${(report.dailyLogs?.length ?? 0) > 0 ? `
    <table><thead><tr><th>Date</th><th>Subject</th><th>Topic</th><th>Rating</th><th>Teacher</th></tr></thead><tbody>
    ${report.dailyLogs!.map((l: any) => `<tr><td>${l.date}</td><td>${l.subject}</td><td>${l.topic}</td><td>${'★'.repeat(l.rating)}${'☆'.repeat(5 - l.rating)}</td><td>${l.teachers?.name || '-'}</td></tr>`).join('')}
    </tbody></table>` : '<p>No daily logs.</p>'}

    <h2>Learning Outcomes</h2>
    ${Object.keys(outcomesBySubject).length > 0 ? Object.entries(outcomesBySubject).map(([sub, items]) => `
    <h3>${sub}</h3>
    <table><thead><tr><th>Outcome</th><th>Level</th><th>Term</th></tr></thead><tbody>
    ${items.map((o: any) => `<tr><td>${o.learning_outcomes?.outcome_text || ''}</td><td>${o.achievement_level}</td><td>${o.term}</td></tr>`).join('')}
    </tbody></table>`).join('') : '<p>No assessments.</p>'}

    <h2>Hifz / Surah Progress</h2>
    ${(report.hifz?.length ?? 0) > 0 ? `
    <table><thead><tr><th>Surah</th><th>Para</th><th>Sabaq</th><th>Sabaqi</th><th>Manzil</th><th>Mistakes</th><th>Status</th></tr></thead><tbody>
    ${report.hifz!.map((h: any) => `<tr><td>${h.surah_name}</td><td>${h.para_number || '-'}</td><td>${h.sabaq || '-'}</td><td>${h.sabaqi || '-'}</td><td>${h.manzil || '-'}</td><td>${h.mistakes_count ?? 0}</td><td>${h.completed_on ? 'Completed' : 'In Progress'}</td></tr>`).join('')}
    </tbody></table>` : '<p>No Hifz records.</p>'}

    <h2>Nazra Progress</h2>
    ${(report.nazra?.length ?? 0) > 0 ? `
    <table><thead><tr><th>Date</th><th>Level</th><th>Last Lesson</th><th>Fluency</th><th>Mistakes</th><th>Target</th></tr></thead><tbody>
    ${report.nazra!.map((n: any) => `<tr><td>${n.date}</td><td>${n.current_level || '-'}</td><td>${n.last_lesson || '-'}</td><td>${n.fluency_rating ? n.fluency_rating + '/5' : '-'}</td><td>${n.mistakes_count ?? 0}</td><td>${n.next_lesson_target || '-'}</td></tr>`).join('')}
    </tbody></table>` : '<p>No Nazra records.</p>'}

    <h2>Seerat Progress</h2>
    ${(report.seerat?.length ?? 0) > 0 ? `
    <table><thead><tr><th>Topic</th><th>Status</th><th>Completed On</th><th>Reflection</th></tr></thead><tbody>
    ${report.seerat!.map((s: any) => `<tr><td>${s.topic}</td><td>${s.completed ? 'Completed' : 'Pending'}</td><td>${s.completed_on || '-'}</td><td>${s.reflection || '-'}</td></tr>`).join('')}
    </tbody></table>` : '<p>No Seerat records.</p>'}

    <h2>Book Reading</h2>
    ${(report.bookLogs?.length ?? 0) > 0 ? `
    <table><thead><tr><th>Book</th><th>Author</th><th>Pages</th><th>Rating</th><th>Summary</th></tr></thead><tbody>
    ${report.bookLogs!.map((b: any) => `<tr><td>${b.books_catalog?.title || '-'}</td><td>${b.books_catalog?.author || '-'}</td><td>${b.pages_read || 0}</td><td>${b.rating ? '★'.repeat(b.rating) : '-'}</td><td>${b.summary || '-'}</td></tr>`).join('')}
    </tbody></table>` : '<p>No book reading records.</p>'}

    <p class="meta" style="margin-top:24px;text-align:center;">Generated on ${new Date().toLocaleDateString()}</p>
    </body></html>`);
    w.document.close();
    w.print();
  }, [selectedStudent, report, attendanceSummary, dateFrom, dateTo]);

  const handleCSV = useCallback(() => {
    if (!selectedStudent || !report) return;
    const rows: string[][] = [['Section', 'Date', 'Detail 1', 'Detail 2', 'Detail 3', 'Detail 4']];

    (report.attendance || []).forEach((a: any) => {
      rows.push(['Attendance', a.date, a.status, a.program, a.remarks || '', '']);
    });
    (report.dailyLogs || []).forEach((l: any) => {
      rows.push(['Daily Log', l.date, l.subject, l.topic, `Rating: ${l.rating}`, l.teachers?.name || '']);
    });
    (report.outcomes || []).forEach((o: any) => {
      rows.push(['Learning Outcome', o.assessed_date, o.learning_outcomes?.subject || '', o.learning_outcomes?.outcome_text || '', o.achievement_level, o.term]);
    });
    (report.hifz || []).forEach((h: any) => {
      rows.push(['Hifz', h.started_on || '', h.surah_name, `Para ${h.para_number || '-'}`, `Mistakes: ${h.mistakes_count ?? 0}`, h.completed_on ? 'Completed' : 'In Progress']);
    });
    (report.nazra || []).forEach((n: any) => {
      rows.push(['Nazra', n.date, n.current_level || '', n.last_lesson || '', `Fluency: ${n.fluency_rating || '-'}/5`, n.next_lesson_target || '']);
    });
    (report.seerat || []).forEach((s: any) => {
      rows.push(['Seerat', s.completed_on || '', s.topic, s.completed ? 'Completed' : 'Pending', s.reflection || '', '']);
    });
    (report.bookLogs || []).forEach((b: any) => {
      rows.push(['Book Reading', '', b.books_catalog?.title || '', b.books_catalog?.author || '', `Pages: ${b.pages_read || 0}`, `Rating: ${b.rating || '-'}`]);
    });

    const csv = rows.map(r => r.map(c => `"${(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedStudent.full_name.replace(/\s+/g, '_')}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [selectedStudent, report]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Reports & Export</h1>
          <p className="text-sm text-muted-foreground">Generate unified student progress reports</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl shadow-card p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Student</label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger><SelectValue placeholder="Select a student" /></SelectTrigger>
              <SelectContent>
                <div className="p-2">
                  <Input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 text-xs" />
                </div>
                {filteredStudents.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.student_code})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">From Date</label>
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">To Date</label>
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
        </div>

        {studentId && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="gap-2" onClick={handlePrint} disabled={isLoading}>
              <Printer className="w-4 h-4" /> Print PDF
            </Button>
            <Button size="sm" variant="outline" className="gap-2" onClick={handleCSV} disabled={isLoading}>
              <FileSpreadsheet className="w-4 h-4" /> Export CSV
            </Button>
          </div>
        )}
      </div>

      {/* Report Content */}
      {!studentId && (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <FileDown className="w-10 h-10 mx-auto mb-3 opacity-40" />
          Select a student to generate their progress report.
        </div>
      )}

      {studentId && isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      )}

      {studentId && !isLoading && report && (
        <div className="space-y-5">
          {/* Student Info */}
          {selectedStudent && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="text-lg font-bold">{selectedStudent.full_name}</h2>
              <p className="text-xs text-muted-foreground">
                {selectedStudent.student_code} · Class {selectedStudent.class_level} · Section {selectedStudent.section} · Father: {selectedStudent.father_name}
              </p>
            </div>
          )}

          {/* Attendance */}
          {attendanceSummary && attendanceSummary.total > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Attendance Summary</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-muted/50 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-primary">{attendanceSummary.total}</p>
                  <p className="text-[10px] text-muted-foreground">Total Days</p>
                </div>
                <div className="bg-success/10 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-success">{attendanceSummary.present}</p>
                  <p className="text-[10px] text-muted-foreground">Present</p>
                </div>
                <div className="bg-destructive/10 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-destructive">{attendanceSummary.absent}</p>
                  <p className="text-[10px] text-muted-foreground">Absent</p>
                </div>
                <div className="bg-warning/10 rounded-lg p-3 text-center">
                  <p className="text-xl font-bold text-warning">{attendanceSummary.late + attendanceSummary.leave}</p>
                  <p className="text-[10px] text-muted-foreground">Late / Leave</p>
                </div>
              </div>
            </div>
          )}

          {/* Daily Logs */}
          {(report.dailyLogs?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Daily Logs ({report.dailyLogs!.length})</h2>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Date</TableHead>
                      <TableHead className="text-xs">Subject</TableHead>
                      <TableHead className="text-xs">Topic</TableHead>
                      <TableHead className="text-xs">Rating</TableHead>
                      <TableHead className="text-xs">Teacher</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.dailyLogs!.slice(0, 20).map((l: any) => (
                      <TableRow key={l.id}>
                        <TableCell className="text-xs">{l.date}</TableCell>
                        <TableCell className="text-xs">{l.subject}</TableCell>
                        <TableCell className="text-xs">{l.topic}</TableCell>
                        <TableCell className="text-xs">{'★'.repeat(l.rating)}{'☆'.repeat(5 - l.rating)}</TableCell>
                        <TableCell className="text-xs">{l.teachers?.name || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {report.dailyLogs!.length > 20 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">Showing 20 of {report.dailyLogs!.length} logs. Export for full data.</p>
                )}
              </div>
            </div>
          )}

          {/* Learning Outcomes */}
          {(report.outcomes?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Learning Outcomes ({report.outcomes!.length})</h2>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Subject</TableHead>
                      <TableHead className="text-xs">Outcome</TableHead>
                      <TableHead className="text-xs">Level</TableHead>
                      <TableHead className="text-xs">Term</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.outcomes!.map((o: any) => (
                      <TableRow key={o.id}>
                        <TableCell className="text-xs">{o.learning_outcomes?.subject}</TableCell>
                        <TableCell className="text-xs">{o.learning_outcomes?.outcome_text}</TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="secondary" className="text-[10px]">{o.achievement_level}</Badge>
                        </TableCell>
                        <TableCell className="text-xs">{o.term}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Hifz */}
          {(report.hifz?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Hifz Progress ({report.hifz!.length})</h2>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Surah</TableHead>
                      <TableHead className="text-xs">Para</TableHead>
                      <TableHead className="text-xs">Sabaq</TableHead>
                      <TableHead className="text-xs">Mistakes</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.hifz!.map((h: any) => (
                      <TableRow key={h.id}>
                        <TableCell className="text-xs">{h.surah_name}</TableCell>
                        <TableCell className="text-xs">{h.para_number || '-'}</TableCell>
                        <TableCell className="text-xs">{h.sabaq || '-'}</TableCell>
                        <TableCell className="text-xs">{h.mistakes_count ?? 0}</TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className={`text-[10px] ${h.completed_on ? 'bg-success/10 text-success' : 'bg-info/10 text-info'}`}>
                            {h.completed_on ? 'Completed' : 'In Progress'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Nazra */}
          {(report.nazra?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Nazra Progress ({report.nazra!.length})</h2>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Date</TableHead>
                      <TableHead className="text-xs">Level</TableHead>
                      <TableHead className="text-xs">Last Lesson</TableHead>
                      <TableHead className="text-xs">Fluency</TableHead>
                      <TableHead className="text-xs">Mistakes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.nazra!.map((n: any) => (
                      <TableRow key={n.id}>
                        <TableCell className="text-xs">{n.date}</TableCell>
                        <TableCell className="text-xs">{n.current_level || '-'}</TableCell>
                        <TableCell className="text-xs">{n.last_lesson || '-'}</TableCell>
                        <TableCell className="text-xs">{n.fluency_rating ? `${n.fluency_rating}/5` : '-'}</TableCell>
                        <TableCell className="text-xs">{n.mistakes_count ?? 0}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Seerat */}
          {(report.seerat?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Seerat Progress ({report.seerat!.length})</h2>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Topic</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Completed On</TableHead>
                      <TableHead className="text-xs">Reflection</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.seerat!.map((s: any) => (
                      <TableRow key={s.id}>
                        <TableCell className="text-xs">{s.topic}</TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className={`text-[10px] ${s.completed ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                            {s.completed ? 'Done' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">{s.completed_on || '-'}</TableCell>
                        <TableCell className="text-xs max-w-[200px] truncate">{s.reflection || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Book Reading */}
          {(report.bookLogs?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl shadow-card p-4">
              <h2 className="font-semibold text-sm mb-3">Book Reading ({report.bookLogs!.length})</h2>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Book</TableHead>
                      <TableHead className="text-xs">Author</TableHead>
                      <TableHead className="text-xs">Pages</TableHead>
                      <TableHead className="text-xs">Rating</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.bookLogs!.map((b: any) => (
                      <TableRow key={b.id}>
                        <TableCell className="text-xs">{b.books_catalog?.title || '-'}</TableCell>
                        <TableCell className="text-xs">{b.books_catalog?.author || '-'}</TableCell>
                        <TableCell className="text-xs">{b.pages_read || 0}</TableCell>
                        <TableCell className="text-xs">{b.rating ? '★'.repeat(b.rating) : '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* No data at all */}
          {attendanceSummary?.total === 0 && !report.dailyLogs?.length && !report.outcomes?.length &&
           !report.hifz?.length && !report.nazra?.length && !report.seerat?.length && !report.bookLogs?.length && (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No data found for this student in the selected period.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
