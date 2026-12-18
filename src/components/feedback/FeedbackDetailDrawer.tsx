import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Star, Trash2 } from 'lucide-react';
import { Feedback, FeedbackStatus, useDeleteFeedback, useUpdateFeedbackStatus } from '@/hooks/useFeedback';
import { format } from 'date-fns';

const STATUS_LABEL: Record<FeedbackStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  resolved: 'Resolved',
};

export default function FeedbackDetailDrawer({
  feedback, open, onClose, canManage,
}: {
  feedback: Feedback | null;
  open: boolean;
  onClose: () => void;
  canManage: boolean;
}) {
  const update = useUpdateFeedbackStatus();
  const del = useDeleteFeedback();
  const [status, setStatus] = useState<FeedbackStatus>('new');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (feedback) {
      setStatus(feedback.status as FeedbackStatus);
      setNote(feedback.resolution_note ?? '');
    }
  }, [feedback]);

  if (!feedback) return null;

  const onSave = () => {
    update.mutate(
      { id: feedback.id, status, resolution_note: note || null },
      { onSuccess: () => onClose() }
    );
  };

  const onDelete = () => {
    if (!confirm('Delete this feedback permanently?')) return;
    del.mutate(feedback.id, { onSuccess: () => onClose() });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Feedback Detail</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <Badge variant="outline">{feedback.category}</Badge>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map(n => (
                <Star key={n} className={`w-4 h-4 ${n <= feedback.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
              ))}
            </div>
          </div>

          {feedback.target_label && (
            <p className="text-sm">
              <span className="text-muted-foreground">About: </span>
              <span className="font-medium capitalize">{feedback.target_type}</span> — {feedback.target_label}
            </p>
          )}

          {(feedback.submitter_name || feedback.submitter_contact || feedback.submitter_address || feedback.submitter_affiliation || feedback.received_by) && (
            <div className="rounded-md border p-3 bg-muted/30 space-y-1 text-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Submitter</p>
              {feedback.submitter_name && <p><span className="text-muted-foreground">Name: </span>{feedback.submitter_name}</p>}
              {feedback.submitter_contact && <p><span className="text-muted-foreground">Contact: </span>{feedback.submitter_contact}</p>}
              {feedback.submitter_address && <p><span className="text-muted-foreground">Address: </span>{feedback.submitter_address}</p>}
              {feedback.submitter_affiliation && <p><span className="text-muted-foreground">Affiliation: </span>{feedback.submitter_affiliation}</p>}
              {feedback.received_by && <p><span className="text-muted-foreground">Received by: </span>{feedback.received_by}</p>}
            </div>
          )}

          <div>
            <p className="text-xs text-muted-foreground mb-1">Submitted {format(new Date(feedback.created_at), 'PPP p')}</p>
            <p className="text-sm whitespace-pre-wrap bg-muted/40 rounded-md p-3">{feedback.comment}</p>
          </div>

          {canManage ? (
            <>
              <div>
                <Label>Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as FeedbackStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="in_review">In Review</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Resolution / Internal Note</Label>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} placeholder="Internal note (admins only)…" />
              </div>
              <div className="flex gap-2">
                <Button onClick={onSave} disabled={update.isPending} className="flex-1">
                  {update.isPending ? 'Saving…' : 'Save'}
                </Button>
                <Button variant="destructive" size="icon" onClick={onDelete} disabled={del.isPending}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <Badge variant="secondary">{STATUS_LABEL[feedback.status as FeedbackStatus]}</Badge>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
