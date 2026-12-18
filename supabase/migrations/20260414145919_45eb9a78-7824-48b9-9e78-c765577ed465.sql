
CREATE TABLE public.dua_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  dua_name TEXT NOT NULL,
  category TEXT DEFAULT 'daily',
  memorized BOOLEAN NOT NULL DEFAULT false,
  tested_on DATE,
  teacher_id UUID REFERENCES public.teachers(id),
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.dua_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read dua_tracking" ON public.dua_tracking FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage dua_tracking" ON public.dua_tracking FOR ALL TO authenticated USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));
CREATE POLICY "Teachers can delete dua_tracking" ON public.dua_tracking FOR DELETE TO authenticated USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));

CREATE TABLE public.hadees_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  hadees_text TEXT NOT NULL,
  reference TEXT,
  memorized BOOLEAN NOT NULL DEFAULT false,
  tested_on DATE,
  teacher_id UUID REFERENCES public.teachers(id),
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.hadees_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read hadees_tracking" ON public.hadees_tracking FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage hadees_tracking" ON public.hadees_tracking FOR ALL TO authenticated USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));
CREATE POLICY "Teachers can delete hadees_tracking" ON public.hadees_tracking FOR DELETE TO authenticated USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));
