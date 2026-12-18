import { useState, useMemo } from 'react';
import { Check, X, Trash2, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { useStudentPromotions, useApprovePromotion, useRejectPromotion, useDeletePromotion } from '@/hooks/useStudentPromotions';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/contexts/AuthContext';
import StatCard from '@/components/StatCard';

export default function StudentPromotions() {
  const [tab, setTab] = useState('pending');
  const { data: promotions = [], isLoading } = useStudentPromotions(tab);
  const { data: allPromos = [] } = useStudentPromotions('all');
  const { data: students = [] } = useStudents();
  const { isAdmin } = useAuth();
  const approveMutation = useApprovePromotion();
  const rejectMutation = useRejectPromotion();
  const deleteMutation = useDeletePromotion();

  const studentMap = useMemo(() => Object.fromEntries(students.map(s => [s.id, s])), [students]);

  const counts = useMemo(() => ({
    pending: allPromos.filter(p => p.status === 'pending').length,
    approved: allPromos.filter(p => p.status === 'approved').length,
    rejected: allPromos.filter(p => p.status === 'rejected').length,
  }), [allPromos]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-primary" /> Student Promotions
        </h1>
        <p className="text-sm text-muted-foreground">Review and approve class promotion requests</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Requests" value={allPromos.length} icon={GraduationCap} />
        <StatCard label="Pending" value={counts.pending} icon={GraduationCap} />
        <StatCard label="Approved" value={counts.approved} icon={Check} />
        <StatCard label="Rejected" value={counts.rejected} icon={X} />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({counts.approved})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({counts.rejected})</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4 space-y-3">
          {isLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}

          {!isLoading && promotions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">No promotion requests found.</div>
          )}

          {!isLoading && promotions.map(p => {
            const student = studentMap[p.student_id];
            return (
              <div key={p.id} className="bg-card rounded-xl shadow-card p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{student?.full_name ?? 'Unknown student'}</p>
                      {student && <Badge variant="secondary" className="text-[10px]">{student.student_code}</Badge>}
                      <Badge className={`text-[10px] ${
                        p.status === 'pending' ? 'bg-warning/10 text-warning' :
                        p.status === 'approved' ? 'bg-success/10 text-success' :
                        'bg-destructive/10 text-destructive'
                      }`}>{p.status}</Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-sm">
                      <span className="px-2 py-0.5 rounded bg-muted">{p.from_class || '—'} {p.from_section}</span>
                      <span className="text-muted-foreground">→</span>
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold">{p.to_class} {p.to_section}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      {p.academic_year && <span>AY: {p.academic_year}</span>}
                      <span>Requested: {new Date(p.requested_at).toLocaleDateString()}</span>
                      {p.approved_at && <span>Decided: {new Date(p.approved_at).toLocaleDateString()}</span>}
                    </div>
                    {p.notes && <p className="text-xs text-muted-foreground mt-1 italic">"{p.notes}"</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    {p.status === 'pending' && isAdmin && (
                      <>
                        <Button size="sm" className="bg-success text-success-foreground gap-1"
                          onClick={() => approveMutation.mutate({ id: p.id, student_id: p.student_id, to_class: p.to_class, to_section: p.to_section })}
                          disabled={approveMutation.isPending}>
                          <Check className="w-3.5 h-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1"
                          onClick={() => rejectMutation.mutate(p.id)} disabled={rejectMutation.isPending}>
                          <X className="w-3.5 h-3.5" /> Reject
                        </Button>
                      </>
                    )}
                    {isAdmin && (
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive"
                        onClick={() => deleteMutation.mutate(p.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
