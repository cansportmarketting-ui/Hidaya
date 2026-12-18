import { useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquare, Star, Filter } from 'lucide-react';
import { format } from 'date-fns';
import FeedbackFormDialog from '@/components/feedback/FeedbackFormDialog';
import FeedbackDetailDrawer from '@/components/feedback/FeedbackDetailDrawer';
import { FEEDBACK_CATEGORIES, Feedback, useFeedback } from '@/hooks/useFeedback';
import StatCard from '@/components/StatCard';

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  new: { label: 'New', cls: 'bg-info/15 text-info border-info/30' },
  in_review: { label: 'In Review', cls: 'bg-warning/15 text-warning border-warning/30' },
  resolved: { label: 'Resolved', cls: 'bg-success/15 text-success border-success/30' },
};

export default function FeedbackPage() {
  const { isAdmin } = useAuth();
  const { data: feedback = [], isLoading } = useFeedback();
  const [selected, setSelected] = useState<Feedback | null>(null);

  const [fCategory, setFCategory] = useState<string>('all');
  const [fStatus, setFStatus] = useState<string>('all');
  const [fMinRating, setFMinRating] = useState<string>('0');
  const [fFrom, setFFrom] = useState('');
  const [fTo, setFTo] = useState('');

  const filtered = useMemo(() => {
    return feedback.filter(f => {
      if (fCategory !== 'all' && f.category !== fCategory) return false;
      if (fStatus !== 'all' && f.status !== fStatus) return false;
      if (Number(fMinRating) > 0 && f.rating < Number(fMinRating)) return false;
      const d = f.created_at.slice(0, 10);
      if (fFrom && d < fFrom) return false;
      if (fTo && d > fTo) return false;
      return true;
    });
  }, [feedback, fCategory, fStatus, fMinRating, fFrom, fTo]);

  const stats = useMemo(() => {
    const total = feedback.length;
    const open = feedback.filter(f => f.status !== 'resolved').length;
    const avg = total ? (feedback.reduce((s, f) => s + f.rating, 0) / total).toFixed(1) : '—';
    return { total, open, avg };
  }, [feedback]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-primary" />
            {isAdmin ? 'Feedback Inbox' : 'My Feedback'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdmin
              ? 'Review and act on feedback submitted by staff'
              : 'Share feedback about studies, teaching, facilities, and more'}
          </p>
        </div>
        <FeedbackFormDialog />
      </div>

      {isAdmin && (
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Total" value={stats.total} icon={MessageSquare} variant="primary" />
          <StatCard label="Open" value={stats.open} icon={Filter} variant="accent" />
          <StatCard label="Avg Rating" value={stats.avg} icon={Star} variant="success" />
        </div>
      )}

      {isAdmin && (
        <Card className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Category</label>
              <Select value={fCategory} onValueChange={setFCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {FEEDBACK_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Status</label>
              <Select value={fStatus} onValueChange={setFStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="in_review">In Review</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Min Rating</label>
              <Select value={fMinRating} onValueChange={setFMinRating}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Any</SelectItem>
                  <SelectItem value="1">★ 1+</SelectItem>
                  <SelectItem value="2">★ 2+</SelectItem>
                  <SelectItem value="3">★ 3+</SelectItem>
                  <SelectItem value="4">★ 4+</SelectItem>
                  <SelectItem value="5">★ 5</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">From</label>
              <Input type="date" value={fFrom} onChange={(e) => setFFrom(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">To</label>
              <Input type="date" value={fTo} onChange={(e) => setFTo(e.target.value)} />
            </div>
          </div>
          {(fCategory !== 'all' || fStatus !== 'all' || fMinRating !== '0' || fFrom || fTo) && (
            <div className="mt-3 flex justify-end">
              <Button size="sm" variant="ghost" onClick={() => {
                setFCategory('all'); setFStatus('all'); setFMinRating('0'); setFFrom(''); setFTo('');
              }}>Clear filters</Button>
            </div>
          )}
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <MessageSquare className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
          <p className="font-medium">No feedback yet</p>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? 'No feedback matches the current filters.' : 'Share the first piece of feedback.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map(f => {
            const sb = STATUS_BADGE[f.status] ?? STATUS_BADGE.new;
            return (
              <Card
                key={f.id}
                className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setSelected(f)}
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <Badge variant="outline">{f.category}</Badge>
                      <Badge variant="outline" className={sb.cls}>{sb.label}</Badge>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(n => (
                          <Star key={n} className={`w-3.5 h-3.5 ${n <= f.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
                        ))}
                      </div>
                      {f.target_label && (
                        <span className="text-xs text-muted-foreground">· {f.target_label}</span>
                      )}
                    </div>
                    <p className="text-sm line-clamp-2">{f.comment}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{format(new Date(f.created_at), 'PPP p')}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <FeedbackDetailDrawer
        feedback={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        canManage={isAdmin}
      />
    </div>
  );
}
