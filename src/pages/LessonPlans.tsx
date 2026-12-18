import { useState, useMemo, useCallback } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Printer, BookOpenCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTeachers } from '@/hooks/useTeachers';
import { useAuth } from '@/contexts/AuthContext';
import {
  useLessonPlans, useUpsertLessonPlan, useDeleteLessonPlan, DAYS_OF_WEEK, LessonPlan,
} from '@/hooks/useLessonPlans';
import { academySubjects, tarbiyahModules, classLevels } from '@/data/mock';

const allSubjects = [...academySubjects, ...tarbiyahModules];

// Get Monday of given date
function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function fmtISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

function fmtPretty(d: Date) {
  return d.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
}

const planSchema = z.object({
  class_level: z.string().min(1, 'Required'),
  subject: z.string().min(1, 'Required'),
  day_of_week: z.string().min(1, 'Required'),
  topic: z.string().min(1, 'Topic is required'),
  objectives: z.string().optional(),
  activities: z.string().optional(),
  homework: z.string().optional(),
  resources: z.string().optional(),
  notes: z.string().optional(),
  teacher_id: z.string().optional(),
  status: z.string().default('planned'),
});

type PlanForm = z.infer<typeof planSchema>;

export default function LessonPlans() {
  const { user } = useAuth();
  const [weekDate, setWeekDate] = useState(() => getMonday(new Date()));
  const [classFilter, setClassFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<LessonPlan | null>(null);
  const [presetDay, setPresetDay] = useState<string>('Monday');

  const weekStart = fmtISO(weekDate);
  const weekEnd = useMemo(() => {
    const d = new Date(weekDate);
    d.setDate(d.getDate() + 5);
    return d;
  }, [weekDate]);

  const { data: teachers = [] } = useTeachers();
  const { data: plans = [], isLoading } = useLessonPlans(weekStart, classFilter, subjectFilter, teacherFilter);
  const upsertMutation = useUpsertLessonPlan();
  const deleteMutation = useDeleteLessonPlan();

  const form = useForm<PlanForm>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      class_level: '', subject: '', day_of_week: 'Monday', topic: '',
      objectives: '', activities: '', homework: '', resources: '', notes: '',
      teacher_id: '', status: 'planned',
    },
  });

  const plansByDay = useMemo(() => {
    const map: Record<string, LessonPlan[]> = {};
    DAYS_OF_WEEK.forEach(d => { map[d] = []; });
    plans.forEach(p => {
      if (map[p.day_of_week]) map[p.day_of_week].push(p);
    });
    return map;
  }, [plans]);

  const openAdd = (day: string) => {
    setEditing(null);
    setPresetDay(day);
    form.reset({
      class_level: classFilter !== 'all' ? classFilter : '',
      subject: subjectFilter !== 'all' ? subjectFilter : '',
      day_of_week: day,
      topic: '', objectives: '', activities: '', homework: '', resources: '', notes: '',
      teacher_id: teacherFilter !== 'all' ? teacherFilter : '',
      status: 'planned',
    });
    setDialogOpen(true);
  };

  const openEdit = (p: LessonPlan) => {
    setEditing(p);
    form.reset({
      class_level: p.class_level,
      subject: p.subject,
      day_of_week: p.day_of_week,
      topic: p.topic ?? '',
      objectives: p.objectives ?? '',
      activities: p.activities ?? '',
      homework: p.homework ?? '',
      resources: p.resources ?? '',
      notes: p.notes ?? '',
      teacher_id: p.teacher_id ?? '',
      status: p.status ?? 'planned',
    });
    setDialogOpen(true);
  };

  const handleSubmit = (values: PlanForm) => {
    const payload = {
      ...values,
      teacher_id: values.teacher_id || null,
      week_start_date: weekStart,
      created_by: user?.id ?? null,
    };
    upsertMutation.mutate(
      editing ? { id: editing.id, ...payload } as any : payload as any,
      { onSuccess: () => { setDialogOpen(false); setEditing(null); form.reset(); } }
    );
  };

  const shiftWeek = (delta: number) => {
    const d = new Date(weekDate);
    d.setDate(d.getDate() + delta * 7);
    setWeekDate(d);
  };

  const teacherName = (id?: string | null) =>
    id ? teachers.find(t => t.id === id)?.name ?? '—' : null;

  const handlePrint = useCallback(() => {
    const filterMeta = [
      classFilter !== 'all' && classFilter,
      subjectFilter !== 'all' && subjectFilter,
      teacherFilter !== 'all' && teacherName(teacherFilter),
    ].filter(Boolean).join(' · ') || 'All Classes & Subjects';

    const sections = DAYS_OF_WEEK.map((day, idx) => {
      const dayDate = new Date(weekDate);
      dayDate.setDate(dayDate.getDate() + idx);
      const items = plansByDay[day];
      if (!items.length) return '';
      const rows = items.map(p => `
        <tr>
          <td style="padding:6px;border:1px solid #ddd;width:18%">${p.class_level} · ${p.subject}</td>
          <td style="padding:6px;border:1px solid #ddd;"><strong>${p.topic}</strong>${p.objectives ? `<br/><span style="color:#666;font-size:11px">${p.objectives}</span>` : ''}</td>
          <td style="padding:6px;border:1px solid #ddd;width:22%;font-size:11px;color:#555">${p.activities ?? ''}</td>
          <td style="padding:6px;border:1px solid #ddd;width:18%;font-size:11px;color:#555">${p.homework ?? ''}</td>
        </tr>`).join('');
      return `<h3 style="margin:14px 0 4px;font-size:14px">${day} — ${fmtPretty(dayDate)}</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead><tr style="background:#f5f5f5">
            <th style="padding:6px;border:1px solid #ddd;text-align:left">Class · Subject</th>
            <th style="padding:6px;border:1px solid #ddd;text-align:left">Topic / Objectives</th>
            <th style="padding:6px;border:1px solid #ddd;text-align:left">Activities</th>
            <th style="padding:6px;border:1px solid #ddd;text-align:left">Homework</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><title>Weekly Lesson Plan</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;color:#222}
      h1{font-size:18px;margin:0 0 4px}
      .meta{color:#666;font-size:12px;margin-bottom:12px}
      @media print{body{padding:12px}}
      </style></head><body>
      <h1>Weekly Lesson Plan</h1>
      <p class="meta">${fmtPretty(weekDate)} – ${fmtPretty(weekEnd)} · ${filterMeta}</p>
      ${sections || '<p style="color:#999">No lesson plans for this week.</p>'}
      <p style="margin-top:18px;font-size:10px;color:#999">Printed ${new Date().toLocaleString('en-PK')}</p>
      </body></html>`;

    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.print(); }
  }, [plansByDay, weekDate, weekEnd, classFilter, subjectFilter, teacherFilter, teachers]);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-primary" /> Weekly Lesson Plans
          </h1>
          <p className="text-sm text-muted-foreground">Plan teaching by class & subject for the week</p>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={handlePrint}>
          <Printer className="w-4 h-4" /> Print
        </Button>
      </div>

      <div className="bg-card rounded-xl shadow-card p-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => shiftWeek(-1)} aria-label="Previous week">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-2 sm:px-3 py-1.5 rounded-lg bg-muted/50 text-xs sm:text-sm font-medium text-center">
              <CalendarDays className="hidden sm:block w-4 h-4 text-primary shrink-0" />
              {fmtPretty(weekDate)} – {fmtPretty(weekEnd)}
            </div>
            <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => shiftWeek(1)} aria-label="Next week">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <Input
            type="date"
            className="h-9 flex-1 min-w-0 sm:flex-none sm:w-[160px]"
            value={fmtISO(weekDate)}
            onChange={(e) => e.target.value && setWeekDate(getMonday(new Date(e.target.value)))}
          />
          <Button variant="ghost" size="sm" onClick={() => setWeekDate(getMonday(new Date()))}>
            This Week
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Select value={classFilter} onValueChange={setClassFilter}>
            <SelectTrigger className="w-full sm:w-[150px] h-9"><SelectValue placeholder="Class" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-9"><SelectValue placeholder="Subject" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={teacherFilter} onValueChange={setTeacherFilter}>
            <SelectTrigger className="col-span-2 w-full sm:w-[170px] h-9"><SelectValue placeholder="Teacher" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Teachers</SelectItem>
              {teachers.filter(t => t.status === 'active').map(t => (
                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-3">
        {DAYS_OF_WEEK.map((day, idx) => {
          const dayDate = new Date(weekDate);
          dayDate.setDate(dayDate.getDate() + idx);
          const items = plansByDay[day];
          return (
            <div key={day} className="bg-card rounded-xl shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-muted/40 border-b">
                <div>
                  <p className="text-sm font-semibold">{day}</p>
                  <p className="text-[11px] text-muted-foreground">{fmtPretty(dayDate)}</p>
                </div>
                <Button size="sm" variant="ghost" className="h-7 gap-1 text-primary" onClick={() => openAdd(day)}>
                  <Plus className="w-3.5 h-3.5" /> Add
                </Button>
              </div>
              <div className="p-3 space-y-2">
                {isLoading && <Skeleton className="h-12 rounded-lg" />}
                {!isLoading && items.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-2">No lessons planned</p>
                )}
                {!isLoading && items.map(p => (
                  <div key={p.id} className="border border-border rounded-lg p-3 hover:border-primary/40 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          <Badge variant="secondary" className="text-[10px]">{p.class_level}</Badge>
                          <Badge variant="outline" className="text-[10px]">{p.subject}</Badge>
                          {teacherName(p.teacher_id) && (
                            <Badge variant="outline" className="text-[10px]">{teacherName(p.teacher_id)}</Badge>
                          )}
                        </div>
                        <p className="text-sm font-medium">{p.topic}</p>
                        {p.objectives && <p className="text-xs text-muted-foreground mt-0.5">{p.objectives}</p>}
                        {(p.activities || p.homework) && (
                          <div className="mt-1.5 text-[11px] space-y-0.5">
                            {p.activities && <p><span className="text-muted-foreground">Activities:</span> {p.activities}</p>}
                            {p.homework && <p><span className="text-muted-foreground">Homework:</span> {p.homework}</p>}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(p)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(p.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Lesson Plan' : `New Lesson — ${presetDay}`}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <FormField control={form.control} name="class_level" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="subject" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="day_of_week" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Day *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {DAYS_OF_WEEK.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="teacher_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Teacher</FormLabel>
                  <Select value={field.value || ''} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {teachers.filter(t => t.status === 'active').map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="topic" render={({ field }) => (
                <FormItem>
                  <FormLabel>Topic / Lesson *</FormLabel>
                  <FormControl><Input placeholder="e.g., Fractions — addition" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="objectives" render={({ field }) => (
                <FormItem>
                  <FormLabel>Learning Objectives</FormLabel>
                  <FormControl><Textarea rows={2} placeholder="What students will learn..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="activities" render={({ field }) => (
                <FormItem>
                  <FormLabel>Activities</FormLabel>
                  <FormControl><Textarea rows={2} placeholder="Class activities, exercises..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="homework" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Homework</FormLabel>
                    <FormControl><Input placeholder="Optional" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="resources" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resources</FormLabel>
                    <FormControl><Input placeholder="Book, page #..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="planned">Planned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl><Textarea rows={2} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={upsertMutation.isPending} className="gradient-primary text-primary-foreground">
                  {upsertMutation.isPending ? 'Saving...' : editing ? 'Update' : 'Save Plan'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
