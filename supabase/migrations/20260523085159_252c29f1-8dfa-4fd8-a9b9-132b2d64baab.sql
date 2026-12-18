CREATE TABLE public.training_reflection_photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reflection_id UUID NOT NULL,
  photo_url TEXT NOT NULL,
  caption TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.training_reflection_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read training_reflection_photos"
ON public.training_reflection_photos FOR SELECT TO authenticated USING (true);

CREATE POLICY "Teachers and admins can manage training_reflection_photos"
ON public.training_reflection_photos FOR ALL TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()))
WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));

CREATE INDEX idx_training_reflection_photos_reflection ON public.training_reflection_photos(reflection_id);