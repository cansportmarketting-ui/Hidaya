import { useState } from 'react';
import { Search, Plus, Pencil, Trash2, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useNazraRecords, useAddNazraRecord, useUpdateNazraRecord, useDeleteNazraRecord } from '@/hooks/useNazraTracking';
import { useUserNames } from '@/hooks/useUserNames';
import PostedBy from '@/components/PostedBy';
import NazraFormDialog from '@/components/nazra/NazraFormDialog';

export default function NazraTracking() {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: records = [], isLoading } = useNazraRecords();
  const addMutation = useAddNazraRecord();
  const updateMutation = useUpdateNazraRecord();
  const deleteMutation = useDeleteNazraRecord();

  const filtered = (records as any[]).filter(r => {
    const name = r.students?.full_name ?? '';
    return name.toLowerCase().includes(search.toLowerCase()) ||
      (r.current_level ?? '').toLowerCase().includes(search.toLowerCase());
  });
  const { getName } = useUserNames(filtered.map((r: any) => r.created_by));

  const handleSubmit = (values: any) => {
    const cleaned = { ...values };
    ['teacher_id', 'current_level', 'last_lesson', 'next_lesson_target', 'tajweed_notes'].forEach(k => {
      if (cleaned[k] === '') cleaned[k] = null;
    });
    if (cleaned.fluency_rating === undefined || cleaned.fluency_rating === '') cleaned.fluency_rating = null;

    if (editing) {
      updateMutation.mutate({ id: editing.id, ...cleaned }, {
        onSuccess: () => { setFormOpen(false); setEditing(null); },
      });
    } else {
      addMutation.mutate(cleaned, {
        onSuccess: () => setFormOpen(false),
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Nazra Tracking</h1>
          <p className="text-sm text-muted-foreground">
            {isLoading ? '...' : `${records.length} records`}
          </p>
        </div>
        <Button className="gradient-primary text-primary-foreground shadow-card gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus className="w-4 h-4" /> Add Record
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search by student or level..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="grid gap-3">
        {isLoading && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}

        {!isLoading && filtered.map((r: any) => (
          <div key={r.id} className="bg-card rounded-xl shadow-card p-4 hover:shadow-elevated transition-shadow">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="font-semibold text-sm">{r.students?.full_name ?? 'Unknown'}</p>
                <p className="text-xs text-muted-foreground">
                  {r.students?.student_code} · {r.teachers?.name ?? 'No teacher'} · {r.date}
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {r.current_level && (
                  <Badge variant="secondary" className="text-[10px]">{r.current_level}</Badge>
                )}
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditing(r); setFormOpen(true); }}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(r.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
              <div className="flex flex-wrap gap-3 text-xs">
                {r.last_lesson && (
                  <span><span className="font-medium text-muted-foreground">Last Lesson:</span> {r.last_lesson}</span>
                )}
                {r.next_lesson_target && (
                  <span><span className="font-medium text-muted-foreground">Target:</span> {r.next_lesson_target}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {r.fluency_rating != null && (
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-warning fill-warning" /> Fluency: {r.fluency_rating}/5
                  </span>
                )}
                {r.mistakes_count != null && r.mistakes_count > 0 && (
                  <span>Mistakes: <strong className="text-destructive">{r.mistakes_count}</strong></span>
                )}
              </div>

              {r.tajweed_notes && <p className="text-xs text-muted-foreground italic">"{r.tajweed_notes}"</p>}
            </div>
            <PostedBy name={getName(r.created_by)} fallback={r.teachers?.name} date={r.created_at} className="mt-2" />
          </div>
        ))}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">No Nazra records found.</div>
        )}
      </div>

      <NazraFormDialog
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setEditing(null); }}
        record={editing}
        onSubmit={handleSubmit}
        loading={addMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Nazra Record?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
