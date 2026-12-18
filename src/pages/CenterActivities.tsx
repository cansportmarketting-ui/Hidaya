import { useState, useMemo } from 'react';
import { useCenterActivities, useAddCenterActivity, useDeleteCenterActivity } from '@/hooks/useCenterActivities';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, Users, Clock, CalendarDays } from 'lucide-react';
import { format, startOfMonth, isAfter } from 'date-fns';
import StatCard from '@/components/StatCard';

const ACTIVITY_TYPES = ['Gents Dars', 'Ladies Dars', 'Quran Class Ladies'] as const;

export default function CenterActivities() {
  const { data: activities = [], isLoading } = useCenterActivities();
  const addMutation = useAddCenterActivity();
  const deleteMutation = useDeleteCenterActivity();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('all');

  const [form, setForm] = useState({
    activity_type: 'Gents Dars',
    date: format(new Date(), 'yyyy-MM-dd'),
    topic: '',
    instructor: '',
    attendees_count: 0,
    duration_minutes: 60,
    notes: '',
  });

  const filtered = useMemo(() => {
    if (tab === 'all') return activities;
    return activities.filter(a => a.activity_type === tab);
  }, [activities, tab]);

  const monthStart = startOfMonth(new Date());
  const thisMonth = activities.filter(a => isAfter(new Date(a.date), monthStart));

  const stats = useMemo(() => {
    const totalSessions = thisMonth.length;
    const avgAttendance = thisMonth.length
      ? Math.round(thisMonth.reduce((s, a) => s + a.attendees_count, 0) / thisMonth.length)
      : 0;
    const byType = ACTIVITY_TYPES.map(t => ({
      type: t,
      count: thisMonth.filter(a => a.activity_type === t).length,
    }));
    return { totalSessions, avgAttendance, byType };
  }, [thisMonth]);

  const handleSubmit = () => {
    addMutation.mutate(form, {
      onSuccess: () => {
        setOpen(false);
        setForm({ activity_type: 'Gents Dars', date: format(new Date(), 'yyyy-MM-dd'), topic: '', instructor: '', attendees_count: 0, duration_minutes: 60, notes: '' });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Center Activities</h1>
          <p className="text-muted-foreground text-sm">Manage Islamic center sessions &amp; classes</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Add Activity</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add Activity</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Activity Type</Label>
                <Select value={form.activity_type} onValueChange={v => setForm(f => ({ ...f, activity_type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
                <div><Label>Attendees</Label><Input type="number" min={0} value={form.attendees_count} onChange={e => setForm(f => ({ ...f, attendees_count: Number(e.target.value) }))} /></div>
              </div>
              <div><Label>Topic</Label><Input value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} /></div>
              <div><Label>Instructor</Label><Input value={form.instructor} onChange={e => setForm(f => ({ ...f, instructor: e.target.value }))} /></div>
              <div><Label>Duration (minutes)</Label><Input type="number" min={0} value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: Number(e.target.value) }))} /></div>
              <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
              <Button className="w-full" onClick={handleSubmit} disabled={addMutation.isPending}>
                {addMutation.isPending ? 'Saving...' : 'Save Activity'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Sessions This Month" value={stats.totalSessions} icon={CalendarDays} />
        <StatCard label="Avg. Attendance" value={stats.avgAttendance} icon={Users} />
        {stats.byType.slice(0, 2).map(b => (
          <StatCard key={b.type} label={b.type} value={`${b.count} sessions`} icon={Clock} />
        ))}
      </div>

      {/* Tabs + Table */}
      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All</TabsTrigger>
              {ACTIVITY_TYPES.map(t => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}
            </TabsList>

            <TabsContent value={tab}>
              {isLoading ? (
                <p className="text-muted-foreground text-center py-8">Loading...</p>
              ) : filtered.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No activities found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Topic</TableHead>
                        <TableHead>Instructor</TableHead>
                        <TableHead>Attendees</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map(a => (
                        <TableRow key={a.id}>
                          <TableCell className="whitespace-nowrap">{format(new Date(a.date), 'dd MMM yyyy')}</TableCell>
                          <TableCell>{a.activity_type}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{a.topic}</TableCell>
                          <TableCell>{a.instructor}</TableCell>
                          <TableCell>{a.attendees_count}</TableCell>
                          <TableCell>{a.duration_minutes ? `${a.duration_minutes} min` : '—'}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(a.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
