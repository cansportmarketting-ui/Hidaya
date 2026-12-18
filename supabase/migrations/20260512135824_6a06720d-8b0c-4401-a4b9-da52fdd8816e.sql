CREATE TABLE public.cleaning_areas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.cleaning_areas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read cleaning_areas"
  ON public.cleaning_areas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage cleaning_areas"
  ON public.cleaning_areas FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

INSERT INTO public.cleaning_areas (name, sort_order) VALUES
  ('Hall', 1),
  ('Class Room 1', 2),
  ('Class Room 2', 3),
  ('Class Room 3', 4),
  ('Washroom 1', 5),
  ('Washroom 2', 6),
  ('Washroom 3', 7),
  ('Ground', 8),
  ('Covered Ground', 9);