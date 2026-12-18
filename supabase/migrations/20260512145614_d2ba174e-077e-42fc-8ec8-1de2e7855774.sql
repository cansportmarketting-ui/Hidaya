
CREATE TABLE public.pbl_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subject text NOT NULL DEFAULT 'science',
  description text,
  grade_level text,
  objectives text,
  materials text,
  duration_days integer,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pbl_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read pbl_projects" ON public.pbl_projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage pbl_projects" ON public.pbl_projects FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));
CREATE TRIGGER update_pbl_projects_updated_at BEFORE UPDATE ON public.pbl_projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.pbl_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL,
  student_id uuid NOT NULL,
  class_level text,
  status text NOT NULL DEFAULT 'in_progress',
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date,
  reflection text,
  teacher_feedback text,
  rating integer,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pbl_executions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read pbl_executions" ON public.pbl_executions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers and admins can manage pbl_executions" ON public.pbl_executions FOR ALL TO authenticated USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid())) WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));
CREATE TRIGGER update_pbl_executions_updated_at BEFORE UPDATE ON public.pbl_executions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.pbl_execution_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL,
  photo_url text NOT NULL,
  caption text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pbl_execution_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read pbl_photos" ON public.pbl_execution_photos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers and admins can manage pbl_photos" ON public.pbl_execution_photos FOR ALL TO authenticated USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid())) WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));
