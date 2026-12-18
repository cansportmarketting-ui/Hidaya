import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit, CheckCircle, Circle } from 'lucide-react';
import { useDuaRecords, useAddDuaRecord, useUpdateDuaRecord, useDeleteDuaRecord } from '@/hooks/useDuaTracking';
import { useStudents } from '@/hooks/useStudents';
import { useTeachers } from '@/hooks/useTeachers';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useDuaCatalog } from '@/hooks/useTarbiyahMasters';
import { useUserNames } from '@/hooks/useUserNames';
import PostedBy from '@/components/PostedBy';

const duaCategories = ['Daily', 'Salah', 'Travel', 'Food', 'Morning/Evening', 'Other'];

export default function DuaTracking() {
  const { data: records, isLoading } = useDuaRecords();
  const { data: students } = useStudents();
  const { data: teachers } = useTeachers();
  const { data: duaCatalog = [] } = useDuaCatalog(true);
  const addRecord = useAddDuaRecord();
  const updateRecord = useUpdateDuaRecord();
  const deleteRecord = useDeleteDuaRecord();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ student_id: '', dua_name: '', category: 'daily', memorized: false, tested_on: '', teacher_id: '', remarks: '' });

  const resetForm = () => setForm({ student_id: '', dua_name: '', category: 'daily', memorized: false, tested_on: '', teacher_id: '', remarks: '' });

  const handleOpen = (record?: any) => {
    if (record) {
      setEditing(record);
      setForm({ student_id: record.student_id, dua_name: record.dua_name, category: record.category || 'daily', memorized: record.memorized, tested_on: record.tested_on || '', teacher_id: record.teacher_id || '', remarks: record.remarks || '' });
    } else {
      setEditing(null);
      resetForm();
    }
    setOpen(true);
  };

  const handleSubmit = () => {
    const payload: any = { ...form, tested_on: form.tested_on || null, teacher_id: form.teacher_id || null, remarks: form.remarks || null };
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
          <h1 className="text-2xl font-bold text-foreground">Dua Memorization</h1>
          <p className="text-sm text-muted-foreground">Track student dua memorization progress</p>
        </div>
        <Button onClick={() => handleOpen()} className="gap-2"><Plus className="w-4 h-4" /> Add Record</Button>
      </div>

      {isLoading ? <p>Loading...</p> : (
        <DuaList
          records={records ?? []}
          onEdit={handleOpen}
          onDelete={(id) => deleteRecord.mutate(id)}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Add'} Dua Record</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Student</Label>
              <Select value={form.student_id} onValueChange={v => setForm(f => ({ ...f, student_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students?.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.student_code})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Dua Name</Label>
              <Select
                value={form.dua_name}
                onValueChange={(v) => {
                  const item = duaCatalog.find((d: any) => d.name === v);
                  setForm(f => ({ ...f, dua_name: v, category: item?.category || f.category }));
                }}
              >
                <SelectTrigger><SelectValue placeholder={duaCatalog.length ? 'Select dua' : 'No duas in catalog — add via Tarbiyah Masters'} /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {duaCatalog.map((d: any) => (
                    <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{duaCategories.map(c => <SelectItem key={c} value={c.toLowerCase()}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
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
            <Button onClick={handleSubmit} disabled={!form.student_id || !form.dua_name} className="w-full">{editing ? 'Update' : 'Add'} Record</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DuaList({ records, onEdit, onDelete }: { records: any[]; onEdit: (r: any) => void; onDelete: (id: string) => void }) {
  const { getName } = useUserNames(records.map(r => r.created_by));
  if (records.length === 0) return <p className="text-center text-muted-foreground py-8">No dua records yet</p>;
  return (
    <div className="grid gap-4">
      {records.map((r: any) => (
        <Card key={r.id}>
          <CardContent className="py-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {r.memorized ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
                <div>
                  <p className="font-medium">{r.dua_name}</p>
                  <p className="text-sm text-muted-foreground">{r.students?.full_name} ({r.students?.student_code})</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{r.category}</Badge>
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
