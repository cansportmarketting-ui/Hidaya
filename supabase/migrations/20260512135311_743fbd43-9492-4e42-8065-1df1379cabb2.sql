CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.lesson_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  teacher_id UUID,
  class_level TEXT NOT NULL,
  subject TEXT NOT NULL,
  week_start_date DATE NOT NULL,
  day_of_week TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  activities TEXT,
  homework TEXT,
  resources TEXT,
  objectives TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'planned',
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_lesson_plans_week ON public.lesson_plans(week_start_date, class_level, subject);
CREATE INDEX idx_lesson_plans_teacher ON public.lesson_plans(teacher_id);

ALTER TABLE public.lesson_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read lesson_plans"
  ON public.lesson_plans FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Teachers can manage lesson_plans"
  ON public.lesson_plans FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()))
  WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));

CREATE TRIGGER update_lesson_plans_updated_at
  BEFORE UPDATE ON public.lesson_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();