import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, ChevronsUpDown } from 'lucide-react';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { useStudents } from '@/hooks/useStudents';
import { useTeachers } from '@/hooks/useTeachers';
import { academySubjects, tarbiyahModules, ratingLabels } from '@/data/mock';

const schema = z.object({
  student_id: z.string().min(1, 'Select a student'),
  teacher_id: z.string().optional(),
  program: z.enum(['academy', 'tarbiyah']),
  subject: z.string().min(1, 'Select a subject'),
  topic: z.string().min(1, 'Topic is required'),
  homework: z.string().optional(),
  rating: z.coerce.number().min(1).max(5),
  notes: z.string().optional(),
  next_target: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}

export default function DailyLogFormDialog({ open, onOpenChange, onSubmit, loading }: Props) {
  const { data: students = [] } = useStudents();
  const { data: teachers = [] } = useTeachers();
  const activeStudents = students.filter(s => s.status === 'active');
  const activeTeachers = teachers.filter(t => t.status === 'active');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '', teacher_id: '', program: 'academy', subject: '', topic: '',
      homework: '', rating: 3, notes: '', next_target: '',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const selectedProgram = form.watch('program');
  const subjects = selectedProgram === 'academy' ? academySubjects : tarbiyahModules;

  useEffect(() => {
    if (open) {
      form.reset({
        student_id: '', teacher_id: '', program: 'academy', subject: '', topic: '',
        homework: '', rating: 3, notes: '', next_target: '',
        date: new Date().toISOString().split('T')[0],
      });
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Daily Log</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="student_id" render={({ field }) => {
              const [openCombo, setOpenCombo] = useState(false);
              const selected = activeStudents.find(s => s.id === field.value);
              return (
                <FormItem className="flex flex-col">
                  <FormLabel>Student *</FormLabel>
                  <Popover open={openCombo} onOpenChange={setOpenCombo}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          role="combobox"
                          className={cn('w-full justify-between font-normal', !field.value && 'text-muted-foreground')}
                        >
                          {selected ? `${selected.full_name} (${selected.student_code})` : 'Select student'}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                      <Command
                        filter={(value, search) => {
                          const s = activeStudents.find(st => st.id === value);
                          if (!s) return 0;
                          const hay = `${s.full_name} ${s.student_code} ${s.class_level ?? ''}`.toLowerCase();
                          return hay.includes(search.toLowerCase()) ? 1 : 0;
                        }}
                      >
                        <CommandInput placeholder="Search by name or code..." />
                        <CommandList>
                          <CommandEmpty>No student found.</CommandEmpty>
                          <CommandGroup>
                            {activeStudents.map(s => (
                              <CommandItem
                                key={s.id}
                                value={s.id}
                                onSelect={() => { field.onChange(s.id); setOpenCombo(false); }}
                              >
                                <Check className={cn('mr-2 h-4 w-4', field.value === s.id ? 'opacity-100' : 'opacity-0')} />
                                <span className="flex-1">{s.full_name}</span>
                                <span className="text-xs text-muted-foreground ml-2">{s.student_code}</span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              );
            }} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="program" render={({ field }) => (
                <FormItem>
                  <FormLabel>Program *</FormLabel>
                  <Select value={field.value} onValueChange={(v) => { field.onChange(v); form.setValue('subject', ''); }}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="academy">Academy</SelectItem>
                      <SelectItem value="tarbiyah">Tarbiyah</SelectItem>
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
                      {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
            </div>

            <FormField control={form.control} name="topic" render={({ field }) => (
              <FormItem>
                <FormLabel>Topic / Lesson Covered *</FormLabel>
                <FormControl><Input placeholder="e.g., Fractions Chapter 5" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="homework" render={({ field }) => (
              <FormItem>
                <FormLabel>Homework / Task</FormLabel>
                <FormControl><Input placeholder="Optional" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="rating" render={({ field }) => (
              <FormItem>
                <FormLabel>Performance Rating *</FormLabel>
                <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(r => (
                      <SelectItem key={r} value={String(r)}>{r} — {ratingLabels[r]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="next_target" render={({ field }) => (
              <FormItem>
                <FormLabel>Next Target</FormLabel>
                <FormControl><Input placeholder="Optional" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Notes</FormLabel>
                <FormControl><Textarea rows={2} placeholder="Any observations..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground">
                {loading ? 'Saving...' : 'Save Log Entry'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
