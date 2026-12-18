
-- SESSIONS
CREATE TABLE public.training_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  topic TEXT NOT NULL,
  trainer TEXT,
  session_type TEXT NOT NULL DEFAULT 'in_person',
  duration_minutes INTEGER,
  location TEXT,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.training_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read training_sessions" ON public.training_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage training_sessions" ON public.training_sessions FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- SESSION ATTENDEES
CREATE TABLE public.training_session_attendees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  teacher_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'present',
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (session_id, teacher_id)
);
ALTER TABLE public.training_session_attendees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read training_attendees" ON public.training_session_attendees FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage training_attendees" ON public.training_session_attendees FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- TOPICS
CREATE TABLE public.training_topics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  category TEXT,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.training_topics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read training_topics" ON public.training_topics FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage training_topics" ON public.training_topics FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- VIDEOS
CREATE TABLE public.training_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  topic_id UUID NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.training_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read training_videos" ON public.training_videos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage training_videos" ON public.training_videos FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- ASSIGNMENTS
CREATE TABLE public.training_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  topic_id UUID NOT NULL,
  teacher_id UUID NOT NULL,
  assigned_by UUID,
  assigned_on DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'assigned',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (topic_id, teacher_id)
);
ALTER TABLE public.training_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read training_assignments" ON public.training_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage training_assignments" ON public.training_assignments FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- REFLECTIONS
CREATE TABLE public.training_reflections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL,
  reflection TEXT NOT NULL,
  submitted_on DATE NOT NULL DEFAULT CURRENT_DATE,
  admin_rating INTEGER,
  admin_feedback TEXT,
  submitted_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.training_reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read training_reflections" ON public.training_reflections FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers and admins can manage reflections" ON public.training_reflections FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()))
  WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));

CREATE TRIGGER update_training_reflections_updated_at
  BEFORE UPDATE ON public.training_reflections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
