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
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useStudents } from '@/hooks/useStudents';
import { useTeachers } from '@/hooks/useTeachers';
import { useSeeratTopics } from '@/hooks/useTarbiyahMasters';

const schema = z.object({
  student_id: z.string().min(1, 'Select a student'),
  teacher_id: z.string().optional(),
  topic: z.string().min(1, 'Topic is required'),
  completed: z.boolean(),
  completed_on: z.string().optional(),
  reflection: z.string().optional(),
  assessment_notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: any | null;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}

export default function SeeratFormDialog({ open, onOpenChange, record, onSubmit, loading }: Props) {
  const { data: students = [] } = useStudents();
  const { data: teachers = [] } = useTeachers();
  const { data: seeratTopics = [] } = useSeeratTopics(true);
  const activeStudents = students.filter(s => s.status === 'active');
  const activeTeachers = teachers.filter(t => t.status === 'active');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '', teacher_id: '', topic: '', completed: false,
      completed_on: '', reflection: '', assessment_notes: '',
    },
  });

  useEffect(() => {
    if (record) {
      form.reset({
        student_id: record.student_id,
        teacher_id: record.teacher_id ?? '',
        topic: record.topic,
        completed: record.completed ?? false,
        completed_on: record.completed_on ?? '',
        reflection: record.reflection ?? '',
        assessment_notes: record.assessment_notes ?? '',
      });
    } else {
      form.reset({
        student_id: '', teacher_id: '', topic: '', completed: false,
        completed_on: '', reflection: '', assessment_notes: '',
      });
    }
  }, [record, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{record ? 'Edit Seerat Record' : 'Add Seerat Record'}</DialogTitle>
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

            <FormField control={form.control} name="topic" render={({ field }) => (
              <FormItem>
                <FormLabel>Topic *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue placeholder={seeratTopics.length ? 'Select topic' : 'No topics — add via Tarbiyah Masters'} /></SelectTrigger></FormControl>
                  <SelectContent className="max-h-72">
                    {seeratTopics.map((t: any) => (
                      <SelectItem key={t.id} value={t.title}>
                        {t.title}{t.category ? ` — ${t.category}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="completed" render={({ field }) => (
                <FormItem className="flex items-center gap-2 space-y-0 pt-2">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="cursor-pointer">Completed</FormLabel>
                </FormItem>
              )} />
              <FormField control={form.control} name="completed_on" render={({ field }) => (
                <FormItem>
                  <FormLabel>Completed On</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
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

            <FormField control={form.control} name="reflection" render={({ field }) => (
              <FormItem>
                <FormLabel>Student Reflection</FormLabel>
                <FormControl><Textarea rows={2} placeholder="Student's reflection on the topic..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="assessment_notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Assessment Notes</FormLabel>
                <FormControl><Textarea rows={2} placeholder="Teacher's assessment notes..." {...field} /></FormControl>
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
