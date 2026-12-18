import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit, CheckCircle, Circle } from 'lucide-react';
import { useHadeesRecords, useAddHadeesRecord, useUpdateHadeesRecord, useDeleteHadeesRecord } from '@/hooks/useHadeesTracking';
import { useStudents } from '@/hooks/useStudents';
import { useTeachers } from '@/hooks/useTeachers';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useHadeesCatalog } from '@/hooks/useTarbiyahMasters';
import { useUserNames } from '@/hooks/useUserNames';
import PostedBy from '@/components/PostedBy';

export default function HadeesTracking() {
  const { data: records, isLoading } = useHadeesRecords();
  const { data: students } = useStudents();
  const { data: teachers } = useTeachers();
  const { data: hadeesCatalog = [] } = useHadeesCatalog(true);
  const addRecord = useAddHadeesRecord();
  const updateRecord = useUpdateHadeesRecord();
  const deleteRecord = useDeleteHadeesRecord();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ student_id: '', hadees_text: '', reference: '', memorized: false, tested_on: '', teacher_id: '', remarks: '' });

  const resetForm = () => setForm({ student_id: '', hadees_text: '', reference: '', memorized: false, tested_on: '', teacher_id: '', remarks: '' });

  const handleOpen = (record?: any) => {
    if (record) {
      setEditing(record);
      setForm({ student_id: record.student_id, hadees_text: record.hadees_text, reference: record.reference || '', memorized: record.memorized, tested_on: record.tested_on || '', teacher_id: record.teacher_id || '', remarks: record.remarks || '' });
    } else {
      setEditing(null);
      resetForm();
    }
    setOpen(true);
  };

  const handleSubmit = () => {
    const payload: any = { ...form, tested_on: form.tested_on || null, teacher_id: form.teacher_id || null, remarks: form.remarks || null, reference: form.reference || null };
    if (editing) {
      updateRecord.mutate({ id: editing.id, ...payload }, { onSuccess: () => setOpen(false) });
    } else {
      addRecord.mutate(payload, { onSuccess: () => setOpen(false) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hadees Memorization</h1>
          <p className="text-sm text-muted-foreground">Track student hadees memorization progress</p>
        </div>
        <Button onClick={() => handleOpen()} className="gap-2"><Plus className="w-4 h-4" /> Add Record</Button>
      </div>

      {isLoading ? <p>Loading...</p> : (
        <HadeesList
          records={records ?? []}
          onEdit={handleOpen}
          onDelete={(id) => deleteRecord.mutate(id)}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Add'} Hadees Record</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Student</Label>
              <Select value={form.student_id} onValueChange={v => setForm(f => ({ ...f, student_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students?.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.student_code})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Select Hadees</Label>
              <Select
                value={form.hadees_text}
                onValueChange={(v) => {
                  const item = hadeesCatalog.find((h: any) => h.hadees_text === v);
                  setForm(f => ({ ...f, hadees_text: v, reference: item?.reference || f.reference }));
                }}
              >
                <SelectTrigger><SelectValue placeholder={hadeesCatalog.length ? 'Pick from catalog' : 'No hadees in catalog — add via Tarbiyah Masters'} /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {hadeesCatalog.map((h: any) => (
                    <SelectItem key={h.id} value={h.hadees_text}>
                      <span className="line-clamp-1">{h.hadees_text}{h.reference ? ` — ${h.reference}` : ''}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Hadees Text (editable)</Label><Textarea value={form.hadees_text} onChange={e => setForm(f => ({ ...f, hadees_text: e.target.value }))} /></div>
            <div><Label>Reference (Book / Number)</Label><Input value={form.reference} onChange={e => setForm(f => ({ ...f, reference: e.target.value }))} placeholder="e.g. Bukhari #1" /></div>
            <div className="flex items-center gap-2">
              <Checkbox checked={form.memorized} onCheckedChange={v => setForm(f => ({ ...f, memorized: !!v }))} />
              <Label>Memorized</Label>
            </div>
            <div><Label>Tested On</Label><Input type="date" value={form.tested_on} onChange={e => setForm(f => ({ ...f, tested_on: e.target.value }))} /></div>
            <div><Label>Teacher</Label>
              <Select value={form.teacher_id} onValueChange={v => setForm(f => ({ ...f, teacher_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                <SelectContent>{teachers?.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Remarks</Label><Textarea value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} /></div>
            <Button onClick={handleSubmit} disabled={!form.student_id || !form.hadees_text} className="w-full">{editing ? 'Update' : 'Add'} Record</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HadeesList({ records, onEdit, onDelete }: { records: any[]; onEdit: (r: any) => void; onDelete: (id: string) => void }) {
  const { getName } = useUserNames(records.map(r => r.created_by));
  if (records.length === 0) return <p className="text-center text-muted-foreground py-8">No hadees records yet</p>;
  return (
    <div className="grid gap-4">
      {records.map((r: any) => (
        <Card key={r.id}>
          <CardContent className="py-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {r.memorized ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
                <div>
                  <p className="font-medium line-clamp-1">{r.hadees_text}</p>
                  <p className="text-sm text-muted-foreground">{r.students?.full_name} ({r.students?.student_code}){r.reference ? ` • ${r.reference}` : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {r.memorized && <Badge className="bg-green-100 text-green-700">Memorized</Badge>}
                {r.teachers?.name && <Badge variant="secondary">{r.teachers.name}</Badge>}
                <Button size="icon" variant="ghost" onClick={() => onEdit(r)}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => onDelete(r.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </div>
            </div>
            <PostedBy name={getName(r.created_by)} fallback={r.teachers?.name} date={r.created_at} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
