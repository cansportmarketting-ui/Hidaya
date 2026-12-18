import { useState, useMemo, useCallback, useEffect } from 'react';
import { Plus, Trash2, Settings, ClipboardCheck, Printer, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useStudents } from '@/hooks/useStudents';
import {
  useLearningOutcomes, useAddLearningOutcome, useUpdateLearningOutcome, useDeleteLearningOutcome,
  useStudentOutcomeAssessments, useUpsertOutcomeAssessment,
} from '@/hooks/useOutcomeAssessments';
import { useAuth } from '@/contexts/AuthContext';
import { academySubjects, classLevels } from '@/data/mock';
import { toast } from '@/hooks/use-toast';

const ACHIEVEMENT_LEVELS = ['Excellent', 'Good', 'Satisfactory', 'Needs Improvement', 'Not Achieved'];
const TERMS = ['Term 1', 'Term 2', 'Term 3', 'Final'];

const achievementColor: Record<string, string> = {
  'Excellent': 'bg-success/10 text-success border-success/30',
  'Good': 'bg-info/10 text-info border-info/30',
  'Satisfactory': 'bg-warning/10 text-warning border-warning/30',
  'Needs Improvement': 'bg-destructive/10 text-destructive border-destructive/30',
  'Not Achieved': 'bg-muted text-muted-foreground border-muted',
  'Not Assessed': 'bg-muted/50 text-muted-foreground border-muted',
};

const outcomeSchema = z.object({
  subject: z.string().min(1, 'Required'),
  class_level: z.string().min(1, 'Required'),
  outcome_text: z.string().min(3, 'Outcome text is required'),
  sort_order: z.coerce.number().min(0).default(0),
});

export default function AcademicAssessments() {
  const [tab, setTab] = useState('assess');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Academic Assessments</h1>
        <p className="text-sm text-muted-foreground">Outcome-based student assessment</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="assess" className="gap-1.5">
            <ClipboardCheck className="w-4 h-4" /> Assess Students
          </TabsTrigger>
          <TabsTrigger value="outcomes" className="gap-1.5">
            <Settings className="w-4 h-4" /> Manage Outcomes
          </TabsTrigger>
        </TabsList>
        <TabsContent value="assess"><AssessStudentsTab /></TabsContent>
        <TabsContent value="outcomes"><ManageOutcomesTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function AssessStudentsTab() {
  const [classFilter, setClassFilter] = useState('all');
  const [studentId, setStudentId] = useState('');
  const [subject, setSubject] = useState('all');
  const [term, setTerm] = useState('Term 1');

  const { user } = useAuth();
  const { data: students = [] } = useStudents();
  const activeStudents = students.filter(s => s.status === 'active');
  const filteredStudents = classFilter === 'all'
    ? activeStudents
    : activeStudents.filter(s => s.class_level === classFilter);
  const selectedStudent = activeStudents.find(s => s.id === studentId);

  useEffect(() => {
    if (studentId && selectedStudent && classFilter !== 'all' && selectedStudent.class_level !== classFilter) {
      setStudentId('');
    }
  }, [classFilter, studentId, selectedStudent]);

  const { data: outcomes = [], isLoading: outcomesLoading } = useLearningOutcomes(
    subject, selectedStudent?.class_level
  );
  const { data: assessments = [], isLoading: assessLoading } = useStudentOutcomeAssessments(studentId, term);
  const upsertMutation = useUpsertOutcomeAssessment();

  const assessmentMap = useMemo(() => {
    const map: Record<string, any> = {};
    (assessments as any[]).forEach(a => { map[a.learning_outcome_id] = a; });
    return map;
  }, [assessments]);

  const handleLevelChange = (outcomeId: string, level: string) => {
    if (!studentId) return;
    upsertMutation.mutate({
      student_id: studentId,
      learning_outcome_id: outcomeId,
      achievement_level: level,
      term,
      assessed_by: user?.id ?? null,
    });
  };

  const isLoading = outcomesLoading || assessLoading;

  const handlePrint = useCallback(() => {
    if (!selectedStudent || outcomes.length === 0) return;
    const rows = outcomes.map(o => {
      const level = assessmentMap[o.id]?.achievement_level ?? 'Not Assessed';
      return `<tr>
        <td style="padding:8px;border:1px solid #ddd;">${o.subject}</td>
        <td style="padding:8px;border:1px solid #ddd;">${o.outcome_text}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;font-weight:600;">${level}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><title>Learning Outcomes - ${selectedStudent.full_name}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:30px;color:#222}
        h1{font-size:20px;margin-bottom:4px}
        .meta{color:#666;font-size:13px;margin-bottom:20px}
        table{width:100%;border-collapse:collapse;font-size:13px}
        th{background:#f5f5f5;padding:8px;border:1px solid #ddd;text-align:left}
        @media print{body{padding:15px}}
      </style></head><body>
      <h1>${selectedStudent.full_name} — Learning Outcomes Report</h1>
      <p class="meta">${selectedStudent.student_code} · ${selectedStudent.class_level} · ${term} · ${subject === 'all' ? 'All Subjects' : subject}</p>
      <table><thead><tr><th>Subject</th><th>Learning Outcome</th><th style="text-align:center">Achievement</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <p style="margin-top:20px;font-size:11px;color:#999">Printed on ${new Date().toLocaleDateString('en-PK', { year:'numeric', month:'long', day:'numeric' })}</p>
      </body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.print();
    }
  }, [selectedStudent, outcomes, assessmentMap, term, subject]);

  return (
    <div className="space-y-4 mt-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Class" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={studentId} onValueChange={setStudentId}>
          <SelectTrigger className="w-full sm:w-[260px]"><SelectValue placeholder="Select student" /></SelectTrigger>
          <SelectContent>
            {filteredStudents.length === 0 && (
              <div className="px-2 py-3 text-xs text-muted-foreground">No students in this class</div>
            )}
            {filteredStudents.map(s => (
              <SelectItem key={s.id} value={s.id}>
                {s.full_name} ({s.student_code}) — {s.class_level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger className="w-full sm:w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {academySubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={term} onValueChange={setTerm}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        {studentId && outcomes.length > 0 && (
          <Button variant="outline" size="sm" className="gap-1.5 ml-auto" onClick={handlePrint}>
            <Printer className="w-4 h-4" /> Print
          </Button>
        )}
      </div>

      {!studentId && (
        <div className="text-center py-12 text-muted-foreground text-sm">Select a student to begin assessment.</div>
      )}

      {studentId && selectedStudent && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
              {selectedStudent.full_name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <p className="font-semibold text-sm">{selectedStudent.full_name}</p>
              <p className="text-xs text-muted-foreground">{selectedStudent.class_level} · {term}</p>
            </div>
          </div>

          {isLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}

          {!isLoading && outcomes.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No learning outcomes defined for {selectedStudent.class_level}. Go to "Manage Outcomes" to add them.
            </div>
          )}

          {!isLoading && outcomes.map(o => {
            const current = assessmentMap[o.id]?.achievement_level ?? 'Not Assessed';
            const colorClass = achievementColor[current] ?? achievementColor['Not Assessed'];
            return (
              <div key={o.id} className="bg-card rounded-xl shadow-card p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <Badge variant="secondary" className="text-[10px] mb-1">{o.subject}</Badge>
                    <p className="text-sm">{o.outcome_text}</p>
                  </div>
                  <Badge variant="outline" className={`text-[10px] whitespace-nowrap ${colorClass}`}>
                    {current}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ACHIEVEMENT_LEVELS.map(level => (
                    <button
                      key={level}
                      onClick={() => handleLevelChange(o.id, level)}
                      disabled={upsertMutation.isPending}
                      className={`px-2 py-1 rounded-md text-[10px] font-medium border transition-all ${
                        current === level
                          ? achievementColor[level]
                          : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ManageOutcomesTab() {
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);

  const { data: outcomes = [], isLoading } = useLearningOutcomes(subjectFilter, classFilter);
  const addMutation = useAddLearningOutcome();
  const updateMutation = useUpdateLearningOutcome();
  const deleteMutation = useDeleteLearningOutcome();

  const form = useForm({
    resolver: zodResolver(outcomeSchema),
    defaultValues: { subject: '', class_level: '', outcome_text: '', sort_order: 0 },
  });

  const openAdd = () => {
    setEditing(null);
    form.reset({ subject: '', class_level: '', outcome_text: '', sort_order: 0 });
    setFormOpen(true);
  };

  const openEdit = (o: any) => {
    setEditing(o);
    form.reset({
      subject: o.subject,
      class_level: o.class_level,
      outcome_text: o.outcome_text,
      sort_order: o.sort_order ?? 0,
    });
    setFormOpen(true);
  };

  const handleSubmit = (values: z.infer<typeof outcomeSchema>) => {
    const payload = values as { subject: string; class_level: string; outcome_text: string; sort_order: number };
    if (editing) {
      updateMutation.mutate({ id: editing.id, ...payload }, {
        onSuccess: () => { setFormOpen(false); setEditing(null); form.reset(); },
      });
    } else {
      addMutation.mutate(payload, {
        onSuccess: () => { setFormOpen(false); form.reset(); },
      });
    }
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex gap-3">
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {academySubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={classFilter} onValueChange={setClassFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button className="gradient-primary text-primary-foreground gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Outcome
        </Button>
      </div>

      <div className="grid gap-2">
        {isLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}

        {!isLoading && outcomes.map(o => (
          <div key={o.id} className="bg-card rounded-xl shadow-card p-3 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="text-[10px]">{o.subject}</Badge>
                <Badge variant="outline" className="text-[10px]">{o.class_level}</Badge>
              </div>
              <p className="text-sm mt-1">{o.outcome_text}</p>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(o)}>
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(o.id)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}

        {!isLoading && outcomes.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">No learning outcomes defined yet.</div>
        )}
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Edit Learning Outcome' : 'Add Learning Outcome'}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="subject" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {academySubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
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
              </div>
              <FormField control={form.control} name="outcome_text" render={({ field }) => (
                <FormItem>
                  <FormLabel>Learning Outcome *</FormLabel>
                  <FormControl><Textarea rows={2} placeholder="e.g., Can solve two-digit addition problems" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="sort_order" render={({ field }) => (
                <FormItem>
                  <FormLabel>Sort Order</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={addMutation.isPending || updateMutation.isPending} className="gradient-primary text-primary-foreground">
                  {(addMutation.isPending || updateMutation.isPending) ? 'Saving...' : editing ? 'Update Outcome' : 'Add Outcome'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
