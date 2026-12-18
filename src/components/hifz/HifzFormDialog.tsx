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

// Surahs of Para Amma (Juz 30) — from An-Naba (78) to An-Nas (114)
const AMMA_SURAHS = [
  '78. An-Naba', '79. An-Nazi\u2019at', '80. \u2018Abasa', '81. At-Takwir', '82. Al-Infitar',
  '83. Al-Mutaffifin', '84. Al-Inshiqaq', '85. Al-Buruj', '86. At-Tariq', '87. Al-A\u2018la',
  '88. Al-Ghashiyah', '89. Al-Fajr', '90. Al-Balad', '91. Ash-Shams', '92. Al-Layl',
  '93. Ad-Duha', '94. Ash-Sharh', '95. At-Tin', '96. Al-\u2018Alaq', '97. Al-Qadr',
  '98. Al-Bayyinah', '99. Az-Zalzalah', '100. Al-\u2018Adiyat', '101. Al-Qari\u2018ah',
  '102. At-Takathur', '103. Al-\u2018Asr', '104. Al-Humazah', '105. Al-Fil',
  '106. Quraysh', '107. Al-Ma\u2018un', '108. Al-Kawthar', '109. Al-Kafirun',
  '110. An-Nasr', '111. Al-Masad', '112. Al-Ikhlas', '113. Al-Falaq', '114. An-Nas',
];

const schema = z.object({
  student_id: z.string().min(1, 'Select a student'),
  teacher_id: z.string().optional(),
  surah_name: z.string().min(1, 'Surah name is required'),
  para_number: z.coerce.number().min(1).max(30).optional(),
  sabaq: z.string().optional(),
  sabaqi: z.string().optional(),
  manzil: z.string().optional(),
  target: z.string().optional(),
  mistakes_count: z.coerce.number().min(0).optional(),
  started_on: z.string().optional(),
  completed_on: z.string().optional(),
  revision_due_date: z.string().optional(),
  teacher_notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: any | null;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}

export default function HifzFormDialog({ open, onOpenChange, record, onSubmit, loading }: Props) {
  const { data: students = [] } = useStudents();
  const { data: teachers = [] } = useTeachers();
  const activeStudents = students.filter(s => s.status === 'active');
  const activeTeachers = teachers.filter(t => t.status === 'active');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: '', teacher_id: '', surah_name: '', para_number: undefined,
      sabaq: '', sabaqi: '', manzil: '', target: '', mistakes_count: 0,
      started_on: '', completed_on: '', revision_due_date: '', teacher_notes: '',
    },
  });

  useEffect(() => {
    if (record) {
      form.reset({
        student_id: record.student_id,
        teacher_id: record.teacher_id ?? '',
        surah_name: record.surah_name,
        para_number: record.para_number ?? undefined,
        sabaq: record.sabaq ?? '',
        sabaqi: record.sabaqi ?? '',
        manzil: record.manzil ?? '',
        target: record.target ?? '',
        mistakes_count: record.mistakes_count ?? 0,
        started_on: record.started_on ?? '',
        completed_on: record.completed_on ?? '',
        revision_due_date: record.revision_due_date ?? '',
        teacher_notes: record.teacher_notes ?? '',
      });
    } else {
      form.reset({
        student_id: '', teacher_id: '', surah_name: '', para_number: undefined,
        sabaq: '', sabaqi: '', manzil: '', target: '', mistakes_count: 0,
        started_on: '', completed_on: '', revision_due_date: '', teacher_notes: '',
      });
    }
  }, [record, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{record ? 'Edit Hifz Record' : 'Add Hifz Record'}</DialogTitle>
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
              <FormField control={form.control} name="surah_name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Surah Name * (Para Amma)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select Surah" /></SelectTrigger></FormControl>
                    <SelectContent className="max-h-72">
                      {AMMA_SURAHS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="para_number" render={({ field }) => (
                <FormItem>
                  <FormLabel>Para Number</FormLabel>
                  <FormControl><Input type="number" min={1} max={30} placeholder="1-30" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField control={form.control} name="sabaq" render={({ field }) => (
                <FormItem>
                  <FormLabel>Sabaq (New Lesson)</FormLabel>
                  <FormControl><Input placeholder="Today's lesson" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="sabaqi" render={({ field }) => (
                <FormItem>
                  <FormLabel>Sabaqi (Recent)</FormLabel>
                  <FormControl><Input placeholder="Recent revision" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="manzil" render={({ field }) => (
                <FormItem>
                  <FormLabel>Manzil (Old)</FormLabel>
                  <FormControl><Input placeholder="Old revision" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="target" render={({ field }) => (
                <FormItem>
                  <FormLabel>Target</FormLabel>
                  <FormControl><Input placeholder="e.g., Complete Para 5" {...field} /></FormControl>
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

            <div className="grid grid-cols-3 gap-4">
              <FormField control={form.control} name="started_on" render={({ field }) => (
                <FormItem>
                  <FormLabel>Started On</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="completed_on" render={({ field }) => (
                <FormItem>
                  <FormLabel>Completed On</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="revision_due_date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Revision Due</FormLabel>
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

            <FormField control={form.control} name="teacher_notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Teacher Notes</FormLabel>
                <FormControl><Textarea rows={2} placeholder="Observations..." {...field} /></FormControl>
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
