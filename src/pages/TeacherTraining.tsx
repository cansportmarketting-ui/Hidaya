import { useState, useMemo, useRef } from 'react';
import { format } from 'date-fns';
import {
  GraduationCap, Plus, Trash2, Pencil, Users, Video, ExternalLink,
  ClipboardList, MessageSquare, Star, Calendar, Search, ImagePlus, X,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { useTeachers } from '@/hooks/useTeachers';
import { useUserNames } from '@/hooks/useUserNames';
import { useAuth } from '@/contexts/AuthContext';
import {
  useTrainingSessions, useUpsertTrainingSession, useDeleteTrainingSession,
  useSessionAttendees, useSetSessionAttendees,
  useTrainingTopics, useUpsertTrainingTopic, useDeleteTrainingTopic,
  useTrainingVideos, useUpsertTrainingVideo, useDeleteTrainingVideo,
  useTrainingAssignments, useUpsertTrainingAssignment, useDeleteTrainingAssignment,
  useTrainingReflections, useUpsertTrainingReflection, useDeleteTrainingReflection,
  useReflectionPhotos, useUploadReflectionPhoto, useDeleteReflectionPhoto,
} from '@/hooks/useTraining';

export default function TeacherTraining() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-primary" /> Teacher Training
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Conduct training sessions, build a self-study video library, assign topics, and collect reflections.
        </p>
      </div>

      <Tabs defaultValue="sessions">
        <TabsList>
          <TabsTrigger value="sessions">Sessions Log</TabsTrigger>
          <TabsTrigger value="library">Topics & Video Library</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="reflections">Reflections</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions"><SessionsTab /></TabsContent>
        <TabsContent value="library"><LibraryTab /></TabsContent>
        <TabsContent value="assignments"><AssignmentsTab /></TabsContent>
        <TabsContent value="reflections"><ReflectionsTab /></TabsContent>
      </Tabs>
    </div>
  );
}

/* ============================================================
   SESSIONS LOG
   ============================================================ */
function SessionsTab() {
  const { user } = useAuth();
  const { data: sessions = [] } = useTrainingSessions();
  const { data: teachers = [] } = useTeachers();
  const upsert = useUpsertTrainingSession();
  const del = useDeleteTrainingSession();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [attendOpen, setAttendOpen] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm({
      date: format(new Date(), 'yyyy-MM-dd'),
      topic: '', trainer: '', session_type: 'in_person',
      duration_minutes: 60, location: '', notes: '',
    });
    setOpen(true);
  };
  const openEdit = (row: any) => { setEditing(row); setForm(row); setOpen(true); };
  const save = () => {
    if (!form.topic) return;
    upsert.mutate({ ...form, created_by: user?.id }, { onSuccess: () => setOpen(false) });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{sessions.length} session(s)</p>
        <Button size="sm" onClick={openNew}><Plus className="w-4 h-4 mr-1" /> New Session</Button>
      </div>

      <div className="grid gap-3">
        {sessions.length === 0 ? (
          <Card><CardContent className="text-center text-muted-foreground py-10">No training sessions logged yet.</CardContent></Card>
        ) : sessions.map((s: any) => (
          <Card key={s.id}>
            <CardContent className="py-4 space-y-2">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="font-semibold flex items-start gap-2 break-words">
                    <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" /> <span className="min-w-0">{s.topic}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    <span>{format(new Date(s.date), 'dd MMM yyyy')}</span>
                    {s.trainer && <span>Trainer: {s.trainer}</span>}
                    {s.duration_minutes && <span>{s.duration_minutes} min</span>}
                    {s.location && <span>{s.location}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                  <Badge variant={s.session_type === 'online' ? 'secondary' : 'default'}>
                    {s.session_type === 'online' ? 'Online' : s.session_type === 'workshop' ? 'Workshop' : 'In Person'}
                  </Badge>
                  <Button size="sm" variant="outline" onClick={() => setAttendOpen(s.id)}>
                    <Users className="w-4 h-4 mr-1" /> Attendees
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(s)}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => confirm('Delete session?') && del.mutate(s.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
              {s.notes && <p className="text-sm text-muted-foreground">{s.notes}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Session Form */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Training Session</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Date</Label><Input type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
              <div><Label>Type</Label>
                <Select value={form.session_type} onValueChange={v => setForm({ ...form, session_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_person">In Person</SelectItem>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Topic *</Label><Input value={form.topic || ''} onChange={e => setForm({ ...form, topic: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Trainer</Label><Input value={form.trainer || ''} onChange={e => setForm({ ...form, trainer: e.target.value })} /></div>
              <div><Label>Duration (min)</Label><Input type="number" value={form.duration_minutes ?? ''} onChange={e => setForm({ ...form, duration_minutes: e.target.value ? Number(e.target.value) : null })} /></div>
            </div>
            <div><Label>Location / Link</Label><Input value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Room name or meeting URL" /></div>
            <div><Label>Notes</Label><Textarea rows={3} value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
            <Button onClick={save} disabled={upsert.isPending} className="w-full">{editing ? 'Update' : 'Save Session'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Attendees Dialog */}
      {attendOpen && (
        <AttendeesDialog
          sessionId={attendOpen}
          teachers={teachers as any[]}
          onClose={() => setAttendOpen(null)}
        />
      )}
    </div>
  );
}

function AttendeesDialog({ sessionId, teachers, onClose }: { sessionId: string; teachers: any[]; onClose: () => void }) {
  const { data: attendees = [] } = useSessionAttendees(sessionId);
  const setAttendees = useSetSessionAttendees();
  const initial = useMemo(() => new Set(attendees.map(a => a.teacher_id)), [attendees]);
  const [selected, setSelected] = useState<Set<string>>(initial);
  // sync when attendees load
  useMemo(() => { setSelected(new Set(attendees.map(a => a.teacher_id))); }, [attendees.length]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };
  const save = () => {
    setAttendees.mutate(
      { sessionId, teacherIds: Array.from(selected) },
      { onSuccess: onClose },
    );
  };

  const active = teachers.filter(t => t.status === 'active');

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Mark Attendees ({selected.size})</DialogTitle></DialogHeader>
        <div className="space-y-2">
          {active.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No active teachers</p>}
          {active.map(t => (
            <label key={t.id} className="flex items-center gap-3 p-2 rounded hover:bg-muted cursor-pointer">
              <Checkbox checked={selected.has(t.id)} onCheckedChange={() => toggle(t.id)} />
              <span className="text-sm">{t.name}</span>
            </label>
          ))}
        </div>
        <Button onClick={save} disabled={setAttendees.isPending} className="w-full">Save Attendees</Button>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================
   TOPICS & VIDEO LIBRARY
   ============================================================ */
function LibraryTab() {
  const { user } = useAuth();
  const { data: topics = [] } = useTrainingTopics();
  const upsertTopic = useUpsertTrainingTopic();
  const delTopic = useDeleteTrainingTopic();

  const [topicOpen, setTopicOpen] = useState(false);
  const [topicForm, setTopicForm] = useState<any>({});
  const [editingTopic, setEditingTopic] = useState<any>(null);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  const openNewTopic = () => {
    setEditingTopic(null);
    setTopicForm({ title: '', category: '', description: '', is_active: true, sort_order: (topics.length + 1) * 10 });
    setTopicOpen(true);
  };
  const openEditTopic = (row: any) => { setEditingTopic(row); setTopicForm(row); setTopicOpen(true); };
  const saveTopic = () => {
    if (!topicForm.title) return;
    upsertTopic.mutate({ ...topicForm, created_by: user?.id }, { onSuccess: () => setTopicOpen(false) });
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {/* Topics list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Topics ({topics.length})</h3>
          <Button size="sm" onClick={openNewTopic}><Plus className="w-4 h-4 mr-1" /> Topic</Button>
        </div>
        <div className="space-y-2">
          {topics.length === 0 && (
            <Card><CardContent className="text-center text-muted-foreground py-8 text-sm">No topics yet</CardContent></Card>
          )}
          {topics.map((t: any) => (
            <Card key={t.id} className={`cursor-pointer transition ${activeTopic === t.id ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setActiveTopic(t.id)}>
              <CardContent className="py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium truncate">{t.title}</div>
                  <div className="text-xs text-muted-foreground">{t.category || 'Uncategorized'}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!t.is_active && <Badge variant="secondary" className="text-xs">Inactive</Badge>}
                  <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); openEditTopic(t); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); confirm('Delete topic and its videos?') && delTopic.mutate(t.id); }}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Videos panel */}
      <div>
        {activeTopic ? (
          <VideosPanel topicId={activeTopic} topicTitle={topics.find((t: any) => t.id === activeTopic)?.title} />
        ) : (
          <Card><CardContent className="text-center text-muted-foreground py-10 text-sm">
            Select a topic to manage its video library
          </CardContent></Card>
        )}
      </div>

      {/* Topic dialog */}
      <Dialog open={topicOpen} onOpenChange={setTopicOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingTopic ? 'Edit' : 'New'} Topic</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title *</Label><Input value={topicForm.title || ''} onChange={e => setTopicForm({ ...topicForm, title: e.target.value })} /></div>
            <div><Label>Category</Label><Input value={topicForm.category || ''} onChange={e => setTopicForm({ ...topicForm, category: e.target.value })} placeholder="e.g. Pedagogy, Quran Teaching" /></div>
            <div><Label>Description</Label><Textarea rows={3} value={topicForm.description || ''} onChange={e => setTopicForm({ ...topicForm, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Sort Order</Label><Input type="number" value={topicForm.sort_order ?? 0} onChange={e => setTopicForm({ ...topicForm, sort_order: Number(e.target.value) })} /></div>
              <div className="flex items-end gap-2"><Switch checked={topicForm.is_active ?? true} onCheckedChange={v => setTopicForm({ ...topicForm, is_active: v })} /><Label className="mb-2">Active</Label></div>
            </div>
            <Button onClick={saveTopic} disabled={upsertTopic.isPending} className="w-full">{editingTopic ? 'Update' : 'Save Topic'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VideosPanel({ topicId, topicTitle }: { topicId: string; topicTitle?: string }) {
  const { user } = useAuth();
  const { data: videos = [] } = useTrainingVideos(topicId);
  const upsert = useUpsertTrainingVideo();
  const del = useDeleteTrainingVideo();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const openNew = () => { setEditing(null); setForm({ topic_id: topicId, title: '', url: '', sort_order: (videos.length + 1) * 10 }); setOpen(true); };
  const openEdit = (row: any) => { setEditing(row); setForm(row); setOpen(true); };
  const save = () => {
    if (!form.title || !form.url) return;
    upsert.mutate({ ...form, topic_id: topicId, created_by: user?.id }, { onSuccess: () => setOpen(false) });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-sm flex items-center gap-2 min-w-0">
          <Video className="w-4 h-4 text-primary shrink-0" /> <span className="truncate">{topicTitle} — Videos</span>
        </h3>
        <Button size="sm" onClick={openNew}><Plus className="w-4 h-4 mr-1" /> Video</Button>
      </div>
      <div className="space-y-2">
        {videos.length === 0 && (
          <Card><CardContent className="text-center text-muted-foreground py-8 text-sm">No videos yet</CardContent></Card>
        )}
        {videos.map((v: any) => (
          <Card key={v.id}>
            <CardContent className="py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-medium truncate">{v.title}</div>
                <a href={v.url} target="_blank" rel="noreferrer" className="text-xs text-primary flex items-center gap-1 truncate">
                  <ExternalLink className="w-3 h-3 shrink-0" /> <span className="truncate">{v.url}</span>
                </a>
                {v.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{v.description}</p>}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="icon" variant="ghost" onClick={() => openEdit(v)}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => confirm('Delete video?') && del.mutate(v.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Video</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title *</Label><Input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div><Label>URL *</Label><Input value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></div>
            <div><Label>Description</Label><Textarea rows={2} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order ?? 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
            <Button onClick={save} disabled={upsert.isPending} className="w-full">{editing ? 'Update' : 'Save Video'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ============================================================
   ASSIGNMENTS
   ============================================================ */
function AssignmentsTab() {
  const { user } = useAuth();
  const { data: assignments = [] } = useTrainingAssignments();
  const { data: topics = [] } = useTrainingTopics(true);
  const { data: teachers = [] } = useTeachers();
  const upsert = useUpsertTrainingAssignment();
  const del = useDeleteTrainingAssignment();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [filterTeacher, setFilterTeacher] = useState('all');
  const [search, setSearch] = useState('');

  const teacherMap = useMemo(() => Object.fromEntries((teachers as any[]).map(t => [t.id, t])), [teachers]);
  const topicMap = useMemo(() => Object.fromEntries(topics.map((t: any) => [t.id, t])), [topics]);

  const openNew = () => {
    setEditing(null);
    setForm({ topic_id: '', teacher_id: '', assigned_on: format(new Date(), 'yyyy-MM-dd'), due_date: '', status: 'assigned', notes: '' });
    setOpen(true);
  };
  const openEdit = (row: any) => { setEditing(row); setForm(row); setOpen(true); };
  const save = () => {
    if (!form.topic_id || !form.teacher_id) return;
    upsert.mutate({
      ...form,
      due_date: form.due_date || null,
      assigned_by: user?.id,
    }, { onSuccess: () => setOpen(false) });
  };

  const filtered = assignments.filter(a => {
    if (filterTeacher !== 'all' && a.teacher_id !== filterTeacher) return false;
    if (search) {
      const t = topicMap[a.topic_id]?.title?.toLowerCase() || '';
      const tn = teacherMap[a.teacher_id]?.name?.toLowerCase() || '';
      const q = search.toLowerCase();
      if (!t.includes(q) && !tn.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <Label>Search</Label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-8" value={search} onChange={e => setSearch(e.target.value)} placeholder="Topic or teacher..." />
          </div>
        </div>
        <div>
          <Label>Teacher</Label>
          <Select value={filterTeacher} onValueChange={setFilterTeacher}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All teachers</SelectItem>
              {(teachers as any[]).map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button size="sm" onClick={openNew}><Plus className="w-4 h-4 mr-1" /> New Assignment</Button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Topic</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead>Assigned</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No assignments</TableCell></TableRow>
            ) : filtered.map(a => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{topicMap[a.topic_id]?.title || '—'}</TableCell>
                <TableCell>{teacherMap[a.teacher_id]?.name || '—'}</TableCell>
                <TableCell className="text-xs">{format(new Date(a.assigned_on), 'dd MMM yyyy')}</TableCell>
                <TableCell className="text-xs">{a.due_date ? format(new Date(a.due_date), 'dd MMM yyyy') : '—'}</TableCell>
                <TableCell>
                  <Badge variant={a.status === 'completed' ? 'default' : a.status === 'in_progress' ? 'secondary' : 'outline'}>
                    {a.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(a)}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => confirm('Delete assignment?') && del.mutate(a.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Assignment</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Topic *</Label>
              <Select value={form.topic_id} onValueChange={v => setForm({ ...form, topic_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select topic" /></SelectTrigger>
                <SelectContent>{topics.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Teacher *</Label>
              <Select value={form.teacher_id} onValueChange={v => setForm({ ...form, teacher_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                <SelectContent>{(teachers as any[]).filter(t => t.status === 'active').map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Assigned On</Label><Input type="date" value={form.assigned_on || ''} onChange={e => setForm({ ...form, assigned_on: e.target.value })} /></div>
              <div><Label>Due Date</Label><Input type="date" value={form.due_date || ''} onChange={e => setForm({ ...form, due_date: e.target.value })} /></div>
            </div>
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Notes</Label><Textarea rows={2} value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
            <Button onClick={save} disabled={upsert.isPending} className="w-full">{editing ? 'Update' : 'Save Assignment'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ============================================================
   REFLECTIONS
   ============================================================ */
function ReflectionsTab() {
  const { user } = useAuth();
  const { data: assignments = [] } = useTrainingAssignments();
  const { data: reflections = [] } = useTrainingReflections();
  const { data: topics = [] } = useTrainingTopics();
  const { data: teachers = [] } = useTeachers();
  const upsert = useUpsertTrainingReflection();
  const del = useDeleteTrainingReflection();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [filterTeacher, setFilterTeacher] = useState('all');

  const teacherMap = useMemo(() => Object.fromEntries((teachers as any[]).map(t => [t.id, t])), [teachers]);
  const topicMap = useMemo(() => Object.fromEntries(topics.map((t: any) => [t.id, t])), [topics]);
  const assignmentMap = useMemo(() => Object.fromEntries(assignments.map(a => [a.id, a])), [assignments]);

  const openNew = () => {
    setEditing(null);
    setForm({ assignment_id: '', reflection: '', submitted_on: format(new Date(), 'yyyy-MM-dd'), admin_rating: '', admin_feedback: '' });
    setOpen(true);
  };
  const openEdit = (row: any) => { setEditing(row); setForm(row); setOpen(true); };
  const save = () => {
    if (!form.assignment_id || !form.reflection) return;
    upsert.mutate({
      ...form,
      admin_rating: form.admin_rating === '' || form.admin_rating == null ? null : Number(form.admin_rating),
      admin_feedback: form.admin_feedback || null,
      submitted_by: user?.id,
    }, {
      onSuccess: (saved: any) => {
        if (saved?.id) {
          setEditing(saved);
          setForm(saved);
        } else {
          setOpen(false);
        }
      },
    });
  };

  const filtered = reflections.filter(r => {
    const a = assignmentMap[r.assignment_id];
    if (!a) return true;
    if (filterTeacher !== 'all' && a.teacher_id !== filterTeacher) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <Label>Teacher</Label>
          <Select value={filterTeacher} onValueChange={setFilterTeacher}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All teachers</SelectItem>
              {(teachers as any[]).map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button size="sm" onClick={openNew} className="ml-auto"><Plus className="w-4 h-4 mr-1" /> Add Reflection</Button>
      </div>

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <Card><CardContent className="text-center text-muted-foreground py-10">No reflections yet</CardContent></Card>
        ) : filtered.map(r => {
          const a = assignmentMap[r.assignment_id];
          return (
            <Card key={r.id}>
              <CardContent className="py-4 space-y-2">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="font-semibold flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-primary" />
                      {a ? topicMap[a.topic_id]?.title : 'Unknown topic'}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {a ? teacherMap[a.teacher_id]?.name : '—'} • Submitted {format(new Date(r.submitted_on), 'dd MMM yyyy')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.admin_rating != null && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Star className="w-3 h-3" /> {r.admin_rating}/5
                      </Badge>
                    )}
                    <Button size="icon" variant="ghost" onClick={() => openEdit(r)}><Pencil className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => confirm('Delete reflection?') && del.mutate(r.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap">{r.reflection}</p>
                {r.admin_feedback && (
                  <div className="bg-muted/40 border-l-4 border-primary px-3 py-2 rounded text-sm">
                    <div className="text-xs font-semibold text-primary mb-1">Admin Feedback</div>
                    {r.admin_feedback}
                  </div>
                )}
                <ReflectionPhotoGallery reflectionId={r.id} />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Add'} Reflection</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Assignment *</Label>
              <Select value={form.assignment_id} onValueChange={v => setForm({ ...form, assignment_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select assignment" /></SelectTrigger>
                <SelectContent>
                  {assignments.length === 0 && <SelectItem value="none" disabled>No assignments yet</SelectItem>}
                  {assignments.map(a => (
                    <SelectItem key={a.id} value={a.id}>
                      {topicMap[a.topic_id]?.title || 'Topic'} — {teacherMap[a.teacher_id]?.name || 'Teacher'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Submitted On</Label><Input type="date" value={form.submitted_on || ''} onChange={e => setForm({ ...form, submitted_on: e.target.value })} /></div>
            <div><Label>Reflection *</Label><Textarea rows={5} value={form.reflection || ''} onChange={e => setForm({ ...form, reflection: e.target.value })} /></div>
            <div className="border-t pt-3 space-y-3">
              <div className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                <ClipboardList className="w-3 h-3" /> Admin Review (optional)
              </div>
              <div><Label>Rating (1-5)</Label><Input type="number" min={1} max={5} value={form.admin_rating ?? ''} onChange={e => setForm({ ...form, admin_rating: e.target.value })} /></div>
              <div><Label>Feedback</Label><Textarea rows={2} value={form.admin_feedback || ''} onChange={e => setForm({ ...form, admin_feedback: e.target.value })} /></div>
            </div>
            {editing?.id && (
              <div className="border-t pt-3 space-y-2">
                <div className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <ImagePlus className="w-3 h-3" /> Photos
                </div>
                <ReflectionPhotoManager reflectionId={editing.id} />
              </div>
            )}
            <Button onClick={save} disabled={upsert.isPending} className="w-full">
              {editing ? 'Update' : 'Save & Add Photos'}
            </Button>
            {editing?.id && (
              <Button variant="outline" onClick={() => setOpen(false)} className="w-full">Done</Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReflectionPhotoGallery({ reflectionId }: { reflectionId: string }) {
  const { data: photos = [] } = useReflectionPhotos(reflectionId);
  const { getName } = useUserNames((photos as any[]).map(p => p.created_by));
  if (!photos.length) return null;
  return (
    <div className="flex gap-2 flex-wrap pt-1">
      {(photos as any[]).map((p: any) => (
        <div key={p.id} className="flex flex-col items-center">
          <a href={p.photo_url} target="_blank" rel="noreferrer" className="block">
            <img src={p.photo_url} alt={p.caption || 'reflection'} className="w-20 h-20 object-cover rounded border" />
          </a>
          <span className="text-[9px] text-muted-foreground max-w-[80px] truncate" title={getName(p.created_by)}>
            {getName(p.created_by) || '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

function ReflectionPhotoManager({ reflectionId }: { reflectionId: string }) {
  const { data: photos = [] } = useReflectionPhotos(reflectionId);
  const upload = useUploadReflectionPhoto();
  const del = useDeleteReflectionPhoto();
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => upload.mutate({ reflectionId, file }));
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <Input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={e => onFiles(e.target.files)}
        disabled={upload.isPending}
      />
      {photos.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {photos.map((p: any) => (
            <div key={p.id} className="relative group">
              <img src={p.photo_url} alt="" className="w-20 h-20 object-cover rounded border" />
              <button
                type="button"
                onClick={() => confirm('Remove photo?') && del.mutate(p.id)}
                className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
