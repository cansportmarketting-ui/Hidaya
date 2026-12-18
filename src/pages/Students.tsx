import { useState } from 'react';
import { Search, Plus, Pencil, Trash2, ArrowUpCircle } from 'lucide-react';
import PromoteStudentDialog from '@/components/students/PromoteStudentDialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useStudents, useAddStudent, useUpdateStudent, useDeleteStudent, Student } from '@/hooks/useStudents';
import StudentFormDialog from '@/components/students/StudentFormDialog';

export default function Students() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [promoting, setPromoting] = useState<Student | null>(null);

  const { data: students = [], isLoading } = useStudents();
  const addMutation = useAddStudent();
  const updateMutation = useUpdateStudent();
  const deleteMutation = useDeleteStudent();

  const filtered = students.filter((s) => {
    const matchSearch = s.full_name.toLowerCase().includes(search.toLowerCase()) || s.student_code.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchProgram = programFilter === 'all' || s.programs.includes(programFilter);
    return matchSearch && matchStatus && matchProgram;
  });

  const handleSubmit = (values: any) => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, ...values }, {
        onSuccess: () => { setFormOpen(false); setEditing(null); },
      });
    } else {
      addMutation.mutate(values, {
        onSuccess: () => setFormOpen(false),
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-sm text-muted-foreground">
            {isLoading ? '...' : `${students.length} total students enrolled`}
          </p>
        </div>
        <Button className="gradient-primary text-primary-foreground shadow-card gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus className="w-4 h-4" />
          Add Student
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name or ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="left">Left</SelectItem>
          </SelectContent>
        </Select>
        <Select value={programFilter} onValueChange={setProgramFilter}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Program" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Programs</SelectItem>
            <SelectItem value="academy">Academy</SelectItem>
            <SelectItem value="tarbiyah">Tarbiyah</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Student Cards */}
      <div className="grid gap-3">
        {isLoading && Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}

        {!isLoading && filtered.map((s) => (
          <div key={s.id} className="bg-card rounded-xl shadow-card p-3 sm:p-4 flex items-start gap-3 sm:gap-4 hover:shadow-elevated transition-shadow">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground flex-shrink-0 overflow-hidden">
              {(s as any).photo_url ? (
                <img src={(s as any).photo_url} alt={s.full_name} className="w-full h-full object-cover" />
              ) : (
                s.full_name.split(' ').map(n => n[0]).slice(0, 2).join('')
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm break-words">{s.full_name}</p>
                  <p className="text-xs text-muted-foreground break-words">
                    s/o {s.father_name}
                    {(s as any).mother_name ? ` · m/o ${(s as any).mother_name}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-0.5 sm:gap-1.5 flex-shrink-0">
                  <span className={`hidden sm:inline text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    s.status === 'active' ? 'bg-success/10 text-success' :
                    s.status === 'inactive' ? 'bg-warning/10 text-warning' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {s.status}
                  </span>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-primary" title="Promote to next class" onClick={() => setPromoting(s)}>
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditing(s); setFormOpen(true); }}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(s.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <span className={`sm:hidden text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  s.status === 'active' ? 'bg-success/10 text-success' :
                  s.status === 'inactive' ? 'bg-warning/10 text-warning' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {s.status}
                </span>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{s.student_code}</Badge>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{s.class_level} - {s.section}</Badge>
                {s.programs.map(p => (
                  <Badge key={p} variant="outline" className={`text-[10px] px-1.5 py-0 ${p === 'academy' ? 'border-info/30 text-info' : 'border-primary/30 text-primary'}`}>
                    {p}
                  </Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-xs text-muted-foreground">
                {s.phone && <span>{s.phone}</span>}
                {s.admission_date && <span>Joined: {new Date(s.admission_date).toLocaleDateString()}</span>}
              </div>
            </div>
          </div>
        ))}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-sm">No students found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <StudentFormDialog
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setEditing(null); }}
        student={editing}
        onSubmit={handleSubmit}
        loading={addMutation.isPending || updateMutation.isPending}
      />

      <PromoteStudentDialog
        open={!!promoting}
        onOpenChange={(o) => { if (!o) setPromoting(null); }}
        student={promoting}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. All related records may be affected.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
