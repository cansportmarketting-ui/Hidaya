import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Student } from '@/hooks/useStudents';
import { useRequestPromotion } from '@/hooks/useStudentPromotions';
import { classLevels } from '@/data/mock';

function nextClass(current: string) {
  const i = classLevels.findIndex(c => c.toLowerCase() === (current ?? '').toLowerCase());
  return i >= 0 && i < classLevels.length - 1 ? classLevels[i + 1] : '';
}

export default function PromoteStudentDialog({
  open, onOpenChange, student,
}: { open: boolean; onOpenChange: (o: boolean) => void; student: Student | null }) {
  const [toClass, setToClass] = useState('');
  const [toSection, setToSection] = useState('A');
  const [academicYear, setAcademicYear] = useState('');
  const [notes, setNotes] = useState('');
  const requestMutation = useRequestPromotion();

  useEffect(() => {
    if (student && open) {
      setToClass(nextClass(student.class_level) || student.class_level);
      setToSection(student.section || 'A');
      const y = new Date().getFullYear();
      setAcademicYear(`${y}-${y + 1}`);
      setNotes('');
    }
  }, [student, open]);

  if (!student) return null;

  const handleSubmit = () => {
    if (!toClass) return;
    requestMutation.mutate({
      student_id: student.id,
      from_class: student.class_level,
      from_section: student.section,
      to_class: toClass,
      to_section: toSection,
      academic_year: academicYear || null,
      notes: notes || null,
      status: 'pending',
    }, { onSuccess: () => onOpenChange(false) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Promote {student.full_name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="text-xs text-muted-foreground">
            Currently: <span className="font-semibold">{student.class_level} - {student.section}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>To Class</Label>
              <Select value={toClass} onValueChange={setToClass}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>To Section</Label>
              <Input value={toSection} onChange={e => setToSection(e.target.value)} placeholder="A" />
            </div>
          </div>
          <div>
            <Label>Academic Year</Label>
            <Input value={academicYear} onChange={e => setAcademicYear(e.target.value)} placeholder="2026-2027" />
          </div>
          <div>
            <Label>Notes (optional)</Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} />
          </div>
          <p className="text-xs text-warning">Promotion requires admin approval before student class is updated.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={requestMutation.isPending || !toClass} className="gradient-primary text-primary-foreground">
            {requestMutation.isPending ? 'Submitting...' : 'Request Promotion'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
