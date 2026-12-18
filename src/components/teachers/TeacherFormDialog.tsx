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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Teacher } from '@/hooks/useTeachers';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  programs: z.array(z.string()).min(1, 'Select at least one program'),
  subjects: z.array(z.string()).min(1, 'Enter at least one subject'),
  status: z.enum(['active', 'inactive']),
});

type FormValues = z.infer<typeof schema>;

const subjectOptions = ['Quran', 'Hifz', 'Nazra', 'Arabic', 'Urdu', 'English', 'Math', 'Science', 'Islamiyat', 'Seerat'];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher?: Teacher | null;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}

export default function TeacherFormDialog({ open, onOpenChange, teacher, onSubmit, loading }: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      phone: '',
      programs: ['academy'],
      subjects: [],
      status: 'active',
    },
  });

  useEffect(() => {
    if (teacher) {
      form.reset({
        name: teacher.name,
        phone: teacher.phone ?? '',
        programs: teacher.programs,
        subjects: teacher.subjects,
        status: teacher.status as 'active' | 'inactive',
      });
    } else {
      form.reset({
        name: '', phone: '', programs: ['academy'], subjects: [], status: 'active',
      });
    }
  }, [teacher, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{teacher ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name *</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="programs" render={() => (
              <FormItem>
                <FormLabel>Programs *</FormLabel>
                <div className="flex gap-4">
                  {['academy', 'tarbiyah'].map(p => (
                    <FormField key={p} control={form.control} name="programs" render={({ field }) => (
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <Checkbox
                          checked={field.value.includes(p)}
                          onCheckedChange={(checked) => {
                            field.onChange(
                              checked ? [...field.value, p] : field.value.filter((v: string) => v !== p)
                            );
                          }}
                        />
                        <span className="capitalize">{p}</span>
                      </label>
                    )} />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="subjects" render={() => (
              <FormItem>
                <FormLabel>Subjects *</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {subjectOptions.map(s => (
                    <FormField key={s} control={form.control} name="subjects" render={({ field }) => (
                      <label className="flex items-center gap-1.5 text-sm cursor-pointer">
                        <Checkbox
                          checked={field.value.includes(s)}
                          onCheckedChange={(checked) => {
                            field.onChange(
                              checked ? [...field.value, s] : field.value.filter((v: string) => v !== s)
                            );
                          }}
                        />
                        <span>{s}</span>
                      </label>
                    )} />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground">
                {loading ? 'Saving...' : teacher ? 'Update' : 'Add Teacher'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
