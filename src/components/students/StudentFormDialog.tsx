import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, X as XIcon } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Student } from '@/hooks/useStudents';
import { classLevels } from '@/data/mock';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const schema = z.object({
  full_name: z.string().min(2, 'Name is required'),
  father_name: z.string().min(1, 'Father name is required'),
  mother_name: z.string().optional(),
  phone: z.string().optional(),
  dob: z.string().optional(),
  gender: z.enum(['male', 'female']),
  class_level: z.string().min(1, 'Class is required'),
  section: z.string().min(1, 'Section is required'),
  programs: z.array(z.string()).min(1, 'Select at least one program'),
  status: z.enum(['active', 'inactive', 'left']),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
  admission_date: z.string().min(1, 'Joining date is required'),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null;
  onSubmit: (values: FormValues & { photo_url?: string | null; guardian_nic_url?: string | null }) => void;
  loading?: boolean;
}

async function uploadFile(file: File, folder: string): Promise<string | null> {
  const ext = file.name.split('.').pop();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('student-files').upload(path, file);
  if (error) {
    toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
    return null;
  }
  const { data } = supabase.storage.from('student-files').getPublicUrl(path);
  return data.publicUrl;
}

export default function StudentFormDialog({ open, onOpenChange, student, onSubmit, loading }: Props) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [nicFile, setNicFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [nicPreview, setNicPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: '', father_name: '', mother_name: '', phone: '', dob: '', gender: 'male',
      class_level: '', section: 'A', programs: ['academy'], status: 'active',
      address: '', emergency_contact: '', admission_date: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (student) {
      form.reset({
        full_name: student.full_name,
        father_name: student.father_name,
        mother_name: (student as any).mother_name ?? '',
        phone: student.phone ?? '',
        dob: student.dob ?? '',
        gender: student.gender as 'male' | 'female',
        class_level: student.class_level,
        section: student.section,
        programs: student.programs,
        status: student.status as 'active' | 'inactive' | 'left',
        address: student.address ?? '',
        emergency_contact: student.emergency_contact ?? '',
        admission_date: student.admission_date ?? new Date().toISOString().slice(0, 10),
      });
      setPhotoPreview((student as any).photo_url || null);
      setNicPreview((student as any).guardian_nic_url || null);
    } else {
      form.reset({
        full_name: '', father_name: '', mother_name: '', phone: '', dob: '', gender: 'male',
        class_level: '', section: 'A', programs: ['academy'], status: 'active',
        address: '', emergency_contact: '', admission_date: new Date().toISOString().slice(0, 10),
      });
      setPhotoPreview(null);
      setNicPreview(null);
    }
    setPhotoFile(null);
    setNicFile(null);
  }, [student, open]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleNicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNicFile(file);
      setNicPreview(URL.createObjectURL(file));
    }
  };

  const handleFormSubmit = async (values: FormValues) => {
    setUploading(true);
    try {
      let photo_url = (student as any)?.photo_url || null;
      let guardian_nic_url = (student as any)?.guardian_nic_url || null;

      if (photoFile) {
        const url = await uploadFile(photoFile, 'photos');
        if (url) photo_url = url;
      }
      if (nicFile) {
        const url = await uploadFile(nicFile, 'nic');
        if (url) guardian_nic_url = url;
      }

      onSubmit({ ...values, photo_url, guardian_nic_url });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{student ? 'Edit Student' : 'Add New Student'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            {/* Photo Upload */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-dashed border-muted-foreground/30">
                {photoPreview ? (
                  <img src={photoPreview} alt="Student" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1">
                <Label className="text-sm font-medium">Student Photo</Label>
                <Input type="file" accept="image/*" onChange={handlePhotoChange} className="mt-1 text-xs" />
                {photoPreview && !photoFile && (
                  <button type="button" onClick={() => setPhotoPreview(null)} className="text-xs text-destructive mt-1 flex items-center gap-1">
                    <XIcon className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="full_name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name *</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="father_name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Father's Name *</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="mother_name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Mother's Name</FormLabel>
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
              <FormField control={form.control} name="dob" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="admission_date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Joining Date *</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="gender" render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="class_level" render={({ field }) => (
                <FormItem>
                  <FormLabel>Class *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="section" render={({ field }) => (
                <FormItem>
                  <FormLabel>Section *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                    </SelectContent>
                  </Select>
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
                      <SelectItem value="left">Left</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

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
                              checked
                                ? [...field.value, p]
                                : field.value.filter((v: string) => v !== p)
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

            <FormField control={form.control} name="emergency_contact" render={({ field }) => (
              <FormItem>
                <FormLabel>Emergency Contact</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl><Textarea rows={2} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Guardian NIC Upload */}
            <div>
              <Label className="text-sm font-medium">Guardian NIC Copy</Label>
              <Input type="file" accept="image/*,.pdf" onChange={handleNicChange} className="mt-1 text-xs" />
              {nicPreview && (
                <div className="mt-2 flex items-center gap-2">
                  {nicPreview.match(/\.(jpg|jpeg|png|webp|gif)/i) || nicFile?.type.startsWith('image/') ? (
                    <img src={nicPreview} alt="NIC" className="h-16 rounded border object-cover" />
                  ) : (
                    <span className="text-xs text-muted-foreground">File attached ✓</span>
                  )}
                  {!nicFile && (
                    <button type="button" onClick={() => setNicPreview(null)} className="text-xs text-destructive flex items-center gap-1">
                      <XIcon className="w-3 h-3" /> Remove
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading || uploading} className="gradient-primary text-primary-foreground">
                {uploading ? 'Uploading...' : loading ? 'Saving...' : student ? 'Update' : 'Add Student'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
