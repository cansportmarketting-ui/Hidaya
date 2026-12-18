-- Learning outcomes per subject/class
CREATE TABLE public.learning_outcomes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subject TEXT NOT NULL,
  class_level TEXT NOT NULL,
  outcome_text TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.learning_outcomes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read learning_outcomes"
ON public.learning_outcomes FOR SELECT
TO authenticated USING (true);

CREATE POLICY "Admins can manage learning_outcomes"
ON public.learning_outcomes FOR ALL
TO authenticated USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Student outcome assessments
CREATE TABLE public.student_outcome_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  learning_outcome_id UUID NOT NULL REFERENCES public.learning_outcomes(id) ON DELETE CASCADE,
  achievement_level TEXT NOT NULL DEFAULT 'Not Assessed',
  term TEXT NOT NULL DEFAULT 'Term 1',
  assessed_by UUID NULL,
  assessed_date DATE NOT NULL DEFAULT CURRENT_DATE,
  remarks TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(student_id, learning_outcome_id, term)
);

ALTER TABLE public.student_outcome_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read student_outcome_assessments"
ON public.student_outcome_assessments FOR SELECT
TO authenticated USING (true);

CREATE POLICY "Teachers can manage student_outcome_assessments"
ON public.student_outcome_assessments FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()))
WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));