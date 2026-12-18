import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const inv = (qc: any, ...keys: string[]) => keys.forEach(k => qc.invalidateQueries({ queryKey: [k] }));

// ============ SESSIONS ============
export const useTrainingSessions = () => useQuery({
  queryKey: ['training_sessions'],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('training_sessions')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw error;
    return data as any[];
  },
});

export const useUpsertTrainingSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('training_sessions').update(payload).eq('id', payload.id)
        : supabase.from('training_sessions').insert(payload);
      const { error } = await op;
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_sessions'); toast.success('Session saved'); },
    onError: (e: any) => toast.error(e.message),
  });
};
export const useDeleteTrainingSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('training_sessions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_sessions', 'training_attendees'); toast.success('Session removed'); },
    onError: (e: any) => toast.error(e.message),
  });
};

// ============ ATTENDEES ============
export const useSessionAttendees = (sessionId?: string) => useQuery({
  queryKey: ['training_attendees', sessionId],
  enabled: !!sessionId,
  queryFn: async () => {
    const { data, error } = await supabase
      .from('training_session_attendees')
      .select('*')
      .eq('session_id', sessionId!);
    if (error) throw error;
    return data as any[];
  },
});

export const useSetSessionAttendees = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ sessionId, teacherIds }: { sessionId: string; teacherIds: string[] }) => {
      const { error: delErr } = await supabase
        .from('training_session_attendees').delete().eq('session_id', sessionId);
      if (delErr) throw delErr;
      if (teacherIds.length) {
        const rows = teacherIds.map(teacher_id => ({ session_id: sessionId, teacher_id, status: 'present' }));
        const { error } = await supabase.from('training_session_attendees').insert(rows);
        if (error) throw error;
      }
    },
    onSuccess: (_d, vars) => { inv(qc, 'training_attendees'); qc.invalidateQueries({ queryKey: ['training_attendees', vars.sessionId] }); toast.success('Attendees saved'); },
    onError: (e: any) => toast.error(e.message),
  });
};

// ============ TOPICS ============
export const useTrainingTopics = (activeOnly = false) => useQuery({
  queryKey: ['training_topics', { activeOnly }],
  queryFn: async () => {
    let q = supabase.from('training_topics').select('*').order('sort_order', { ascending: true });
    if (activeOnly) q = q.eq('is_active', true);
    const { data, error } = await q;
    if (error) throw error;
    return data as any[];
  },
});
export const useUpsertTrainingTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('training_topics').update(payload).eq('id', payload.id)
        : supabase.from('training_topics').insert(payload);
      const { error } = await op;
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_topics'); toast.success('Topic saved'); },
    onError: (e: any) => toast.error(e.message),
  });
};
export const useDeleteTrainingTopic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('training_topics').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_topics'); toast.success('Topic removed'); },
    onError: (e: any) => toast.error(e.message),
  });
};

// ============ VIDEOS ============
export const useTrainingVideos = (topicId?: string) => useQuery({
  queryKey: ['training_videos', topicId],
  queryFn: async () => {
    let q = supabase.from('training_videos').select('*').order('sort_order', { ascending: true });
    if (topicId) q = q.eq('topic_id', topicId);
    const { data, error } = await q;
    if (error) throw error;
    return data as any[];
  },
});
export const useUpsertTrainingVideo = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('training_videos').update(payload).eq('id', payload.id)
        : supabase.from('training_videos').insert(payload);
      const { error } = await op;
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_videos'); toast.success('Video saved'); },
    onError: (e: any) => toast.error(e.message),
  });
};
export const useDeleteTrainingVideo = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('training_videos').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_videos'); toast.success('Video removed'); },
    onError: (e: any) => toast.error(e.message),
  });
};

// ============ ASSIGNMENTS ============
export const useTrainingAssignments = (filters?: { teacherId?: string; topicId?: string }) => useQuery({
  queryKey: ['training_assignments', filters],
  queryFn: async () => {
    let q = supabase.from('training_assignments').select('*').order('assigned_on', { ascending: false });
    if (filters?.teacherId) q = q.eq('teacher_id', filters.teacherId);
    if (filters?.topicId) q = q.eq('topic_id', filters.topicId);
    const { data, error } = await q;
    if (error) throw error;
    return data as any[];
  },
});
export const useUpsertTrainingAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('training_assignments').update(payload).eq('id', payload.id)
        : supabase.from('training_assignments').insert(payload);
      const { error } = await op;
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_assignments'); toast.success('Assignment saved'); },
    onError: (e: any) => toast.error(e.message),
  });
};
export const useDeleteTrainingAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('training_assignments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_assignments', 'training_reflections'); toast.success('Assignment removed'); },
    onError: (e: any) => toast.error(e.message),
  });
};

// ============ REFLECTIONS ============
export const useTrainingReflections = (assignmentId?: string) => useQuery({
  queryKey: ['training_reflections', assignmentId],
  queryFn: async () => {
    let q = supabase.from('training_reflections').select('*').order('submitted_on', { ascending: false });
    if (assignmentId) q = q.eq('assignment_id', assignmentId);
    const { data, error } = await q;
    if (error) throw error;
    return data as any[];
  },
});
export const useUpsertTrainingReflection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const op = payload.id
        ? supabase.from('training_reflections').update(payload).eq('id', payload.id).select().single()
        : supabase.from('training_reflections').insert(payload).select().single();
      const { data, error } = await op as any;
      if (error) throw error;
      return data;
    },
    onSuccess: () => { inv(qc, 'training_reflections'); toast.success('Reflection saved'); },
    onError: (e: any) => toast.error(e.message),
  });
};

// ============ REFLECTION PHOTOS ============
export const useReflectionPhotos = (reflectionId?: string) => useQuery({
  queryKey: ['training_reflection_photos', reflectionId],
  enabled: !!reflectionId,
  queryFn: async () => {
    const { data, error } = await supabase
      .from('training_reflection_photos' as any)
      .select('*')
      .eq('reflection_id', reflectionId!)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as any[];
  },
});

export const useUploadReflectionPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ reflectionId, file, caption }: { reflectionId: string; file: File; caption?: string }) => {
      const ext = file.name.split('.').pop();
      const path = `training/${reflectionId}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('student-files').upload(path, file);
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('student-files').getPublicUrl(path);
      const { data: userRes } = await supabase.auth.getUser();
      const { error } = await supabase.from('training_reflection_photos' as any).insert({
        reflection_id: reflectionId,
        photo_url: data.publicUrl,
        caption: caption || null,
        created_by: userRes.user?.id ?? null,
      });
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['training_reflection_photos', vars.reflectionId] });
      toast.success('Photo uploaded');
    },
    onError: (e: any) => toast.error(e.message),
  });
};

export const useDeleteReflectionPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('training_reflection_photos' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['training_reflection_photos'] });
      toast.success('Photo removed');
    },
    onError: (e: any) => toast.error(e.message),
  });
};
export const useDeleteTrainingReflection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('training_reflections').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { inv(qc, 'training_reflections'); toast.success('Reflection removed'); },
    onError: (e: any) => toast.error(e.message),
  });
};
