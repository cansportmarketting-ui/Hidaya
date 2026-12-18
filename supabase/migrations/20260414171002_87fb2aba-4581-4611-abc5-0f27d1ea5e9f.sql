
CREATE TABLE public.center_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  activity_type TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  topic TEXT NOT NULL DEFAULT '',
  instructor TEXT NOT NULL DEFAULT '',
  attendees_count INTEGER NOT NULL DEFAULT 0,
  duration_minutes INTEGER NULL,
  notes TEXT NULL,
  created_by UUID NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.center_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read center_activities"
ON public.center_activities FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Admins can manage center_activities"
ON public.center_activities FOR ALL TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));
