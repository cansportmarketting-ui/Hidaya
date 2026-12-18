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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useStudents } from '@/hooks/useStudents';
import { useTeachers } from '@/hooks/useTeachers';

const schema = z.object({
  student_id: z.string().min(1, 'Select a student'),
  teacher_id: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
  current_level: z.string().optional(),
  last_lesson: z.string().optional(),
  next_lesson_target: z.string().optional(),
  fluency_rating: z.coerce.number().min(1).max(5).optional(),
  mistakes_count: z.coerce.number().min(0).optional(),
  tajweed_notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: any | null;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}

export default function NazraFormDialog({ open, onOpenChange, record, onSubmit, loading }: Props) {
  const { data: students = [] } = useStudents();
  const { data: teachers = [] } = useTeachers();
  const activeStudents = students.filter(s => s.status === 'active');
  const activeTeachers = teachers.filter(t => t.status === 'active');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '', teacher_id: '', date: new Date().toISOString().slice(0, 10),
      current_level: '', last_lesson: '', next_lesson_target: '',
      fluency_rating: undefined, mistakes_count: 0, tajweed_notes: '',
    },
  });

  useEffect(() => {
    if (record) {
      form.reset({
        student_id: record.student_id,
        teacher_id: record.teacher_id ?? '',
        date: record.date,
        current_level: record.current_level ?? '',
        last_lesson: record.last_lesson ?? '',
        next_lesson_target: record.next_lesson_target ?? '',
        fluency_rating: record.fluency_rating ?? undefined,
        mistakes_count: record.mistakes_count ?? 0,
        tajweed_notes: record.tajweed_notes ?? '',
      });
    } else {
      form.reset({
        student_id: '', teacher_id: '', date: new Date().toISOString().slice(0, 10),
        current_level: '', last_lesson: '', next_lesson_target: '',
        fluency_rating: undefined, mistakes_count: 0, tajweed_notes: '',
      });
    }
  }, [record, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{record ? 'Edit Nazra Record' : 'Add Nazra Record'}</DialogTitle>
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

            <FormField control={form.control} name="date" render={({ field }) => (
              <FormItem>
                <FormLabel>Date *</FormLabel>
                <FormControl><Input type="date" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="current_level" render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Level</FormLabel>
                  <FormControl><Input placeholder="e.g., Qaida, Para 1" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="last_lesson" render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Lesson</FormLabel>
                  <FormControl><Input placeholder="e.g., Page 15" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="next_lesson_target" render={({ field }) => (
              <FormItem>
                <FormLabel>Next Lesson Target</FormLabel>
                <FormControl><Input placeholder="e.g., Complete Page 16-17" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="fluency_rating" render={({ field }) => (
                <FormItem>
                  <FormLabel>Fluency Rating (1-5)</FormLabel>
                  <FormControl><Input type="number" min={1} max={5} placeholder="1-5" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="mistakes_count" render={({ field }) => (
                <FormItem>
                  <FormLabel>Mistakes</FormLabel>
                  <FormControl><Input type="number" min={0} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="teacher_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Teacher</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {activeTeachers.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="tajweed_notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Tajweed Notes</FormLabel>
                <FormControl><Textarea rows={2} placeholder="Notes on tajweed rules, pronunciation..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground">
                {loading ? 'Saving...' : record ? 'Update' : 'Add Record'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
