import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, Plus, Trash2, Pencil, Image as ImageIcon, Upload, X } from 'lucide-react';
import StatCard from '@/components/StatCard';
import {
  usePBLProjects, useUpsertPBLProject, useDeletePBLProject,
  usePBLExecutions, useUpsertPBLExecution, useDeletePBLExecution,
  usePBLPhotos, useUploadPBLPhoto, useDeletePBLPhoto,
  SUBJECTS, type PBLProject, type PBLExecution,
} from '@/hooks/usePBL';
import { useStudents } from '@/hooks/useStudents';
import { useUserNames } from '@/hooks/useUserNames';

const SUBJECT_COLORS: Record<string, string> = {
  science: 'bg-info/15 text-info',
  history: 'bg-accent/15 text-accent',
  maths: 'bg-primary/15 text-primary',
  islamic: 'bg-success/15 text-success',
  language: 'bg-secondary text-secondary-foreground',
  arts: 'bg-destructive/15 text-destructive',
  other: 'bg-muted text-muted-foreground',
};

export default function ProjectBasedLearning() {
  const [subject, setSubject] = useState<string>('all');
  const { data: projects = [] } = usePBLProjects(subject);
  const [projDialog, setProjDialog] = useState<PBLProject | null | undefined>(undefined);
  const [execProject, setExecProject] = useState<PBLProject | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><FolderKanban className="w-6 h-6 text-primary" />Project-Based Learning</h1>
          <p className="text-sm text-muted-foreground">Manage project library and student executions with photos</p>
        </div>
        <Button onClick={() => setProjDialog(null)}><Plus className="w-4 h-4 mr-1" />New Project</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Projects" value={projects.length} icon={FolderKanban} variant="primary" />
        <StatCard label="Active" value={projects.filter(p => p.is_active).length} icon={FolderKanban} />
        <StatCard label="Subjects" value={new Set(projects.map(p => p.subject)).size} icon={FolderKanban} variant="accent" />
        <StatCard label="Filtered" value={subject === 'all' ? projects.length : projects.length} icon={FolderKanban} variant="info" />
      </div>

      <Tabs value={subject} onValueChange={setSubject}>
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="all">All</TabsTrigger>
          {SUBJECTS.map(s => <TabsTrigger key={s} value={s} className="capitalize">{s}</TabsTrigger>)}
        </TabsList>
        <TabsContent value={subject} className="mt-4">
          {projects.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">No projects yet. Create one to get started.</Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map(p => (
                <ProjectCard key={p.id} project={p} onEdit={() => setProjDialog(p)} onOpen={() => setExecProject(p)} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {projDialog !== undefined && (
        <ProjectDialog project={projDialog} onClose={() => setProjDialog(undefined)} />
      )}
      {execProject && (
        <ExecutionsDialog project={execProject} onClose={() => setExecProject(null)} />
      )}
    </div>
  );
}

function ProjectCard({ project, onEdit, onOpen }: { project: PBLProject; onEdit: () => void; onOpen: () => void }) {
  const del = useDeletePBLProject();
  return (
    <Card className="p-4 space-y-2 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <h3 className="font-semibold leading-tight">{project.title}</h3>
          <div className="flex flex-wrap gap-1 mt-1">
            <Badge variant="outline" className={`capitalize ${SUBJECT_COLORS[project.subject] || ''}`}>{project.subject}</Badge>
            {project.grade_level && <Badge variant="outline">{project.grade_level}</Badge>}
            {project.duration_days && <Badge variant="outline">{project.duration_days}d</Badge>}
          </div>
        </div>
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" onClick={onEdit}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => confirm('Delete project?') && del.mutate(project.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
        </div>
      </div>
      {project.description && <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>}
      <Button size="sm" variant="secondary" className="w-full" onClick={onOpen}>
        <ImageIcon className="w-4 h-4 mr-1" />Student Executions
      </Button>
    </Card>
  );
}

function ProjectDialog({ project, onClose }: { project: PBLProject | null; onClose: () => void }) {
  const upsert = useUpsertPBLProject();
  const [form, setForm] = useState({
    id: project?.id,
    title: project?.title || '',
    subject: project?.subject || 'science',
    grade_level: project?.grade_level || '',
    duration_days: project?.duration_days || '',
    description: project?.description || '',
    objectives: project?.objectives || '',
    materials: project?.materials || '',
    is_active: project?.is_active ?? true,
  });
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{project ? 'Edit Project' : 'New Project'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Subject</Label>
              <Select value={form.subject} onValueChange={v => setForm({ ...form, subject: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Grade / Class</Label><Input value={form.grade_level} onChange={e => setForm({ ...form, grade_level: e.target.value })} /></div>
          </div>
          <div><Label>Duration (days)</Label><Input type="number" value={form.duration_days} onChange={e => setForm({ ...form, duration_days: e.target.value })} /></div>
          <div><Label>Description</Label><Textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
          <div><Label>Objectives</Label><Textarea rows={2} value={form.objectives} onChange={e => setForm({ ...form, objectives: e.target.value })} /></div>
          <div><Label>Materials</Label><Textarea rows={2} value={form.materials} onChange={e => setForm({ ...form, materials: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => upsert.mutate({
            ...form,
            duration_days: form.duration_days ? Number(form.duration_days) : null,
          }, { onSuccess: onClose })}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ExecutionsDialog({ project, onClose }: { project: PBLProject; onClose: () => void }) {
  const { data: execs = [] } = usePBLExecutions(project.id);
  const { data: students = [] } = useStudents();
  const upsert = useUpsertPBLExecution();
  const del = useDeletePBLExecution();
  const [adding, setAdding] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [openExec, setOpenExec] = useState<PBLExecution | null>(null);

  const studentName = (id: string) => students.find(s => s.id === id)?.full_name || 'Unknown';

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{project.title} — Student Executions</DialogTitle></DialogHeader>
        <div className="space-y-3">
          {!adding ? (
            <Button size="sm" onClick={() => setAdding(true)}><Plus className="w-4 h-4 mr-1" />Assign to Student</Button>
          ) : (
            <Card className="p-3 flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-[200px]">
                <Label>Student</Label>
                <Select value={studentId} onValueChange={setStudentId}>
                  <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                  <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.class_level})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Button onClick={() => studentId && upsert.mutate({
                project_id: project.id, student_id: studentId,
                class_level: students.find(s => s.id === studentId)?.class_level,
              }, { onSuccess: () => { setAdding(false); setStudentId(''); } })}>Add</Button>
              <Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            </Card>
          )}

          {execs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No executions yet.</p>
          ) : (
            <div className="space-y-2">
              {execs.map(e => (
                <Card key={e.id} className="p-3 flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-[150px]">
                    <p className="font-medium text-sm">{studentName(e.student_id)}</p>
                    <p className="text-xs text-muted-foreground">{e.start_date} • {e.class_level || '-'}</p>
                  </div>
                  <Badge variant={e.status === 'completed' ? 'default' : 'secondary'}>{e.status}</Badge>
                  <Button size="sm" variant="outline" onClick={() => setOpenExec(e)}>Photos & Details</Button>
                  <Button size="icon" variant="ghost" onClick={() => confirm('Delete?') && del.mutate(e.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </Card>
              ))}
            </div>
          )}
        </div>
        {openExec && <ExecutionDetailDialog execution={openExec} studentName={studentName(openExec.student_id)} onClose={() => setOpenExec(null)} />}
      </DialogContent>
    </Dialog>
  );
}

function ExecutionDetailDialog({ execution, studentName, onClose }: { execution: PBLExecution; studentName: string; onClose: () => void }) {
  const { data: photos = [] } = usePBLPhotos(execution.id);
  const upload = useUploadPBLPhoto();
  const delPhoto = useDeletePBLPhoto();
  const upsert = useUpsertPBLExecution();
  const [form, setForm] = useState({
    id: execution.id,
    status: execution.status,
    end_date: execution.end_date || '',
    reflection: execution.reflection || '',
    teacher_feedback: execution.teacher_feedback || '',
    rating: execution.rating || '',
  });
  const [caption, setCaption] = useState('');

  const onFile = (f: File | undefined) => {
    if (f) upload.mutate({ executionId: execution.id, file: f, caption });
    setCaption('');
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{studentName} — Execution</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>End Date</Label><Input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} /></div>
          </div>
          <div><Label>Student Reflection</Label><Textarea rows={2} value={form.reflection} onChange={e => setForm({ ...form, reflection: e.target.value })} /></div>
          <div><Label>Teacher Feedback</Label><Textarea rows={2} value={form.teacher_feedback} onChange={e => setForm({ ...form, teacher_feedback: e.target.value })} /></div>
          <div><Label>Rating (1-5)</Label><Input type="number" min={1} max={5} value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></div>
          <Button size="sm" onClick={() => upsert.mutate({
            ...form,
            end_date: form.end_date || null,
            rating: form.rating ? Number(form.rating) : null,
          })}>Save Details</Button>

          <div className="border-t pt-3">
            <Label className="flex items-center gap-2"><ImageIcon className="w-4 h-4" />Photos ({photos.length})</Label>
            <div className="flex gap-2 mt-2">
              <Input placeholder="Caption (optional)" value={caption} onChange={e => setCaption(e.target.value)} />
              <Button asChild size="sm" disabled={upload.isPending}>
                <label className="cursor-pointer">
                  <Upload className="w-4 h-4 mr-1" />{upload.isPending ? 'Uploading...' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
                </label>
              </Button>
            </div>
            <PBLPhotoGrid photos={photos} onDelete={(id) => confirm('Delete photo?') && delPhoto.mutate(id)} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PBLPhotoGrid({ photos, onDelete }: { photos: any[]; onDelete: (id: string) => void }) {
  const { getName } = useUserNames(photos.map(p => p.created_by));
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
      {photos.map((p: any) => (
        <div key={p.id} className="relative group">
          <img src={p.photo_url} alt={p.caption || ''} className="w-full h-32 object-cover rounded-md" />
          {p.caption && <p className="text-xs mt-1 text-muted-foreground truncate">{p.caption}</p>}
          <p className="text-[10px] text-muted-foreground truncate">
            Uploaded by <strong className="text-foreground/80">{getName(p.created_by) || 'Unknown'}</strong>
          </p>
          <button onClick={() => onDelete(p.id)} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition">
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
