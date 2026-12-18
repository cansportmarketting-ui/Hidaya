import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, Plus } from 'lucide-react';
import { FEEDBACK_AFFILIATIONS, FEEDBACK_CATEGORIES, FEEDBACK_PROGRAMS, RATING_LABELS, useAddFeedback } from '@/hooks/useFeedback';
import { useTeachers } from '@/hooks/useTeachers';
import { classLevels } from '@/data/mock';
import { toast } from '@/hooks/use-toast';

type TargetType = '' | 'teacher' | 'class' | 'program';

export default function FeedbackFormDialog() {
  const [open, setOpen] = useState(false);
  const add = useAddFeedback();
  const { data: teachers = [] } = useTeachers();

  const [category, setCategory] = useState<string>('Studies');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [targetType, setTargetType] = useState<TargetType>('');
  const [targetId, setTargetId] = useState('');

  // Submitter details
  const [submitterName, setSubmitterName] = useState('');
  const [submitterContact, setSubmitterContact] = useState('');
  const [submitterAddress, setSubmitterAddress] = useState('');
  const [submitterAffiliation, setSubmitterAffiliation] = useState<string>('Parent / Guardian');
  const [receivedBy, setReceivedBy] = useState('');

  const reset = () => {
    setCategory('Studies'); setRating(5); setComment('');
    setTargetType(''); setTargetId('');
    setSubmitterName(''); setSubmitterContact(''); setSubmitterAddress('');
    setSubmitterAffiliation('Parent / Guardian'); setReceivedBy('');
  };

  const resolveLabel = (): { id: string | null; label: string | null } => {
    if (!targetType || !targetId) return { id: null, label: null };
    if (targetType === 'teacher') {
      const t = teachers.find(x => x.id === targetId);
      return { id: targetId, label: t?.name ?? null };
    }
    return { id: targetId, label: targetId };
  };

  const onSubmit = () => {
    const name = submitterName.trim();
    if (!name) {
      toast({ title: "Submitter's name is required", variant: 'destructive' });
      return;
    }
    const trimmed = comment.trim();
    if (!trimmed) {
      toast({ title: 'Comment is required', variant: 'destructive' });
      return;
    }
    if (trimmed.length > 2000) {
      toast({ title: 'Comment too long (max 2000 chars)', variant: 'destructive' });
      return;
    }
    const { id, label } = resolveLabel();
    add.mutate(
      {
        category,
        rating,
        comment: trimmed,
        target_type: targetType || null,
        target_id: id,
        target_label: label,
        submitter_name: name,
        submitter_contact: submitterContact.trim() || null,
        submitter_address: submitterAddress.trim() || null,
        submitter_affiliation: submitterAffiliation || null,
        received_by: receivedBy.trim() || null,
      },
      { onSuccess: () => { reset(); setOpen(false); } }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>
        <Button><Plus className="w-4 h-4 mr-2" />Submit Feedback</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Submit Feedback</DialogTitle></DialogHeader>
        <div className="space-y-4">
          {/* Submitter Details */}
          <div className="space-y-3 rounded-md border p-3 bg-muted/30">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Submitter Details</p>
            <div>
              <Label>Name *</Label>
              <Input value={submitterName} onChange={(e) => setSubmitterName(e.target.value)} maxLength={120} placeholder="Full name" />
            </div>
            <div>
              <Label>Contact Number</Label>
              <Input value={submitterContact} onChange={(e) => setSubmitterContact(e.target.value)} maxLength={30} placeholder="Phone / mobile" />
            </div>
            <div>
              <Label>Address</Label>
              <Textarea value={submitterAddress} onChange={(e) => setSubmitterAddress(e.target.value)} rows={2} maxLength={300} placeholder="Area / locality" />
            </div>
            <div>
              <Label>Affiliation with Hidayah Academy</Label>
              <Select value={submitterAffiliation} onValueChange={setSubmitterAffiliation}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FEEDBACK_AFFILIATIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Feedback Received By</Label>
              <Input value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} maxLength={120} placeholder="Staff member who received it" />
            </div>
          </div>

          <div>
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FEEDBACK_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Rating</Label>
            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1"
                  aria-label={`${n} star${n > 1 ? 's' : ''} - ${RATING_LABELS[n as 1|2|3|4|5]}`}
                  title={RATING_LABELS[n as 1|2|3|4|5]}
                >
                  <Star className={`w-7 h-7 ${n <= rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
                </button>
              ))}
              <span className="text-sm font-medium ml-2">{rating}/5 — {RATING_LABELS[rating as 1|2|3|4|5]}</span>
            </div>
            <ul className="mt-2 grid grid-cols-1 gap-0.5 text-[11px] text-muted-foreground">
              {[1,2,3,4,5].map(n => (
                <li key={n}><span className="font-medium text-foreground">{n} ★</span> — {RATING_LABELS[n as 1|2|3|4|5]}</li>
              ))}
            </ul>
          </div>

          <div>
            <Label>About (optional)</Label>
            <Select value={targetType || 'none'} onValueChange={(v) => { setTargetType(v === 'none' ? '' : v as TargetType); setTargetId(''); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">General feedback</SelectItem>
                <SelectItem value="teacher">A specific teacher</SelectItem>
                <SelectItem value="class">A specific class</SelectItem>
                <SelectItem value="program">A specific program</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {targetType === 'teacher' && (
            <div>
              <Label>Teacher</Label>
              <Select value={targetId} onValueChange={setTargetId}>
                <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                <SelectContent>
                  {teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {targetType === 'class' && (
            <div>
              <Label>Class</Label>
              <Select value={targetId} onValueChange={setTargetId}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {classLevels.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {targetType === 'program' && (
            <div>
              <Label>Program</Label>
              <Select value={targetId} onValueChange={setTargetId}>
                <SelectTrigger><SelectValue placeholder="Select program" /></SelectTrigger>
                <SelectContent>
                  {FEEDBACK_PROGRAMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label>Comment</Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={5}
              maxLength={2000}
              placeholder="Share your feedback…"
            />
            <p className="text-[11px] text-muted-foreground mt-1 text-right">{comment.length}/2000</p>
          </div>

          <Button onClick={onSubmit} disabled={add.isPending} className="w-full">
            {add.isPending ? 'Submitting…' : 'Submit Feedback'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
