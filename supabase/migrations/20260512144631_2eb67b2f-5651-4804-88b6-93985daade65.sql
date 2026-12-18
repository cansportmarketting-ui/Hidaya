
CREATE TABLE public.student_promotions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL,
  from_class TEXT NOT NULL DEFAULT '',
  from_section TEXT NOT NULL DEFAULT '',
  to_class TEXT NOT NULL,
  to_section TEXT NOT NULL DEFAULT 'A',
  academic_year TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  requested_by UUID,
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.student_promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read student_promotions"
ON public.student_promotions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Teachers and admins can request promotions"
ON public.student_promotions FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));

CREATE POLICY "Admins can manage promotions"
ON public.student_promotions FOR UPDATE TO authenticated
USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can delete promotions"
ON public.student_promotions FOR DELETE TO authenticated
USING (is_admin(auth.uid()));

CREATE TRIGGER update_student_promotions_updated_at
BEFORE UPDATE ON public.student_promotions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_student_promotions_status ON public.student_promotions(status);
CREATE INDEX idx_student_promotions_student ON public.student_promotions(student_id);
