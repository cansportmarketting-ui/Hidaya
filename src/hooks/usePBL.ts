import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type PBLProject = {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  grade_level: string | null;
  objectives: string | null;
  materials: string | null;
  duration_days: number | null;
  is_active: boolean;
  created_at: string;
};

export type PBLExecution = {
  id: string;
  project_id: string;
  student_id: string;
  class_level: string | null;
  status: string;
  start_date: string;
  end_date: string | null;
  reflection: string | null;
  teacher_feedback: string | null;
  rating: number | null;
  created_at: string;
};

export type PBLPhoto = {
  id: string;
  execution_id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
};

export const usePBLProjects = (subject?: string) =>
  useQuery({
    queryKey: ['pbl_projects', subject],
    queryFn: async () => {
      let q = supabase.from('pbl_projects' as any).select('*').order('created_at', { ascending: false });
      if (subject && subject !== 'all') q = q.eq('subject', subject);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as PBLProject[];
    },
  });

export const useUpsertPBLProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('pbl_projects' as any).update(payload).eq('id', payload.id)
        : supabase.from('pbl_projects' as any).insert(payload);
      const { error } = await op;
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pbl_projects'] });
      toast.success('Project saved');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useDeletePBLProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('pbl_projects' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pbl_projects'] });
      toast.success('Project removed');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const usePBLExecutions = (projectId?: string) =>
  useQuery({
    queryKey: ['pbl_executions', projectId],
    queryFn: async () => {
      let q = supabase.from('pbl_executions' as any).select('*').order('start_date', { ascending: false });
      if (projectId) q = q.eq('project_id', projectId);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as PBLExecution[];
    },
  });

export const useUpsertPBLExecution = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('pbl_executions' as any).update(payload).eq('id', payload.id)
        : supabase.from('pbl_executions' as any).insert(payload).select().single();
      const { data, error } = await op as any;
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pbl_executions'] });
      toast.success('Execution saved');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useDeletePBLExecution = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('pbl_executions' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pbl_executions'] });
      qc.invalidateQueries({ queryKey: ['pbl_photos'] });
      toast.success('Removed');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const usePBLPhotos = (executionId?: string) =>
  useQuery({
    queryKey: ['pbl_photos', executionId],
    enabled: !!executionId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pbl_execution_photos' as any)
        .select('*')
        .eq('execution_id', executionId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as unknown as PBLPhoto[];
    },
  });

export const useUploadPBLPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ executionId, file, caption }: { executionId: string; file: File; caption?: string }) => {
      const ext = file.name.split('.').pop();
      const path = `pbl/${executionId}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('student-files').upload(path, file);
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('student-files').getPublicUrl(path);
      const { data: userRes } = await supabase.auth.getUser();
      const { error } = await supabase.from('pbl_execution_photos' as any).insert({
        execution_id: executionId,
        photo_url: data.publicUrl,
        caption: caption || null,
        created_by: userRes.user?.id ?? null,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['pbl_photos', vars.executionId] });
      toast.success('Photo uploaded');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useDeletePBLPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('pbl_execution_photos' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pbl_photos'] });
      toast.success('Photo removed');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const SUBJECTS = ['science', 'history', 'maths', 'islamic', 'language', 'arts', 'other'];
