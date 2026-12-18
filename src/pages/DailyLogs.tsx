import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useDailyLogs, useAddDailyLog, useDeleteDailyLog } from '@/hooks/useDailyLogs';
import { useAuth } from '@/contexts/AuthContext';
import { useUserNames } from '@/hooks/useUserNames';
import PostedBy from '@/components/PostedBy';
import DailyLogFormDialog from '@/components/dailylogs/DailyLogFormDialog';
import { ratingLabels } from '@/data/mock';

export default function DailyLogs() {
  const [programFilter, setProgramFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { user } = useAuth();
  const { data: logs = [], isLoading } = useDailyLogs();
  const addMutation = useAddDailyLog();
  const deleteMutation = useDeleteDailyLog();

  const filtered = logs.filter((l: any) =>
    programFilter === 'all' || l.program === programFilter
  );
  const { getName } = useUserNames(filtered.map((l: any) => l.created_by));

  const ratingStars = (rating: number) =>
    '★'.repeat(rating) + '☆'.repeat(5 - rating);

  const handleSubmit = (values: any) => {
    addMutation.mutate({ ...values, created_by: user?.id }, {
      onSuccess: () => setFormOpen(false),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Daily Logs</h1>
          <p className="text-sm text-muted-foreground">
            {isLoading ? '...' : `${logs.length} log entries`}
          </p>
        </div>
        <Button className="gradient-primary text-primary-foreground gap-2" onClick={() => setFormOpen(true)}>
          <Plus className="w-4 h-4" /> New Log Entry
        </Button>
      </div>

      <div className="flex gap-2">
        {['all', 'academy', 'tarbiyah'].map(p => (
          <button
            key={p}
            onClick={() => setProgramFilter(p)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              programFilter === p
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {isLoading && Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}

        {!isLoading && filtered.map((log: any) => (
          <div key={log.id} className="bg-card rounded-xl shadow-card p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="font-semibold text-sm">{log.students?.full_name ?? 'Unknown'}</p>
                <p className="text-xs text-muted-foreground">
                  {log.teachers?.name ?? 'No teacher'} · {log.date}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className={`text-[10px] ${
                  log.program === 'academy' ? 'border-info/30 text-info' : 'border-primary/30 text-primary'
                }`}>
                  {log.program}
                </Badge>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(log.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{log.subject}</span>
                <span className="text-accent text-sm" title={ratingLabels[log.rating]}>{ratingStars(log.rating)}</span>
              </div>
              <p className="text-xs text-muted-foreground">{log.topic}</p>
              {log.homework && <p className="text-xs"><span className="font-medium">HW:</span> {log.homework}</p>}
              {log.next_target && <p className="text-xs"><span className="font-medium">Next:</span> {log.next_target}</p>}
              {log.notes && <p className="text-xs text-muted-foreground italic mt-1">{log.notes}</p>}
            </div>
            <PostedBy name={getName(log.created_by)} fallback={log.teachers?.name} date={log.created_at} className="mt-2" />
          </div>
        ))}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">No log entries found.</div>
        )}
      </div>

      <DailyLogFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
        loading={addMutation.isPending}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Log Entry?</AlertDialogTitle>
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
