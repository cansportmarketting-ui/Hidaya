import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useStudents } from '@/hooks/useStudents';
import { academySubjects } from '@/data/mock';

const schema = z.object({
  student_id: z.string().min(1, 'Select a student'),
  subject: z.string().min(1, 'Select a subject'),
  test_name: z.string().min(1, 'Test name is required'),
  date: z.string().min(1, 'Date is required'),
  total_marks: z.coerce.number().min(1, 'Must be at least 1'),
  obtained_marks: z.coerce.number().min(0),
  grade: z.string().optional(),
  teacher_remarks: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assessment?: any | null;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}

export default function AssessmentFormDialog({ open, onOpenChange, assessment, onSubmit, loading }: Props) {
  const { data: students = [] } = useStudents();
  const activeStudents = students.filter(s => s.status === 'active');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '', subject: '', test_name: '', date: new Date().toISOString().split('T')[0],
      total_marks: 100, obtained_marks: 0, grade: '', teacher_remarks: '',
    },
  });

  useEffect(() => {
    if (assessment) {
      form.reset({
        student_id: assessment.student_id,
        subject: assessment.subject,
        test_name: assessment.test_name,
        date: assessment.date,
        total_marks: assessment.total_marks,
        obtained_marks: assessment.obtained_marks,
        grade: assessment.grade ?? '',
        teacher_remarks: assessment.teacher_remarks ?? '',
      });
    } else {
      form.reset({
        student_id: '', subject: '', test_name: '', date: new Date().toISOString().split('T')[0],
        total_marks: 100, obtained_marks: 0, grade: '', teacher_remarks: '',
      });
    }
  }, [assessment, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{assessment ? 'Edit Assessment' : 'Add Assessment'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="student_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Student *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {activeStudents.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.student_code})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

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

              <FormField control={form.control} name="test_name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Test Name *</FormLabel>
                  <FormControl><Input placeholder="e.g. Monthly Test 1" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="grade" render={({ field }) => (
                <FormItem>
                  <FormLabel>Grade</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'].map(g => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="total_marks" render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Marks *</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="obtained_marks" render={({ field }) => (
                <FormItem>
                  <FormLabel>Obtained Marks *</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="teacher_remarks" render={({ field }) => (
              <FormItem>
                <FormLabel>Teacher Remarks</FormLabel>
                <FormControl><Textarea rows={2} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground">
                {loading ? 'Saving...' : assessment ? 'Update' : 'Add Assessment'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
