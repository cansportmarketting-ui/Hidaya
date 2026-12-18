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
import { Book } from '@/hooks/useBooks';
import { Student } from '@/hooks/useStudents';

const schema = z.object({
  student_id: z.string().min(1, 'Student is required'),
  book_id: z.string().min(1, 'Book is required'),
  start_date: z.string().optional(),
  finish_date: z.string().optional(),
  pages_read: z.coerce.number().min(0).optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  summary: z.string().optional(),
  teacher_feedback: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
  books: Book[];
  students: Student[];
  defaultValues?: Partial<FormValues> | null;
  isEdit?: boolean;
}

export default function ReadingLogFormDialog({ open, onOpenChange, onSubmit, loading, books, students, defaultValues, isEdit }: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '', book_id: '', start_date: '', finish_date: '',
      pages_read: 0, rating: undefined, summary: '', teacher_feedback: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (defaultValues) {
        form.reset({
          student_id: defaultValues.student_id ?? '',
          book_id: defaultValues.book_id ?? '',
          start_date: defaultValues.start_date ?? '',
          finish_date: defaultValues.finish_date ?? '',
          pages_read: defaultValues.pages_read ?? 0,
          rating: defaultValues.rating ?? undefined,
          summary: defaultValues.summary ?? '',
          teacher_feedback: defaultValues.teacher_feedback ?? '',
        });
      } else {
        form.reset({
          student_id: '', book_id: '', start_date: new Date().toISOString().split('T')[0],
          finish_date: '', pages_read: 0, rating: undefined, summary: '', teacher_feedback: '',
        });
      }
    }
  }, [open, defaultValues]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Reading Log' : 'Add Reading Log'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="student_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Student *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {students.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.student_code})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="book_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Book *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select book" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {books.map(b => (
                        <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="start_date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="finish_date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Finish Date</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="pages_read" render={({ field }) => (
                <FormItem>
                  <FormLabel>Pages Read</FormLabel>
                  <FormControl><Input type="number" min={0} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="rating" render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating (1-5)</FormLabel>
                  <Select value={field.value?.toString() ?? ''} onValueChange={(v) => field.onChange(parseInt(v))}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Rate" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map(r => (
                        <SelectItem key={r} value={r.toString()}>{'⭐'.repeat(r)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="summary" render={({ field }) => (
              <FormItem>
                <FormLabel>Student Summary</FormLabel>
                <FormControl><Textarea rows={2} placeholder="What did the student learn?" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="teacher_feedback" render={({ field }) => (
              <FormItem>
                <FormLabel>Teacher Feedback</FormLabel>
                <FormControl><Textarea rows={2} placeholder="Teacher notes..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground">
                {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Log'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
