
-- Fix search_path on generate_student_code function
CREATE OR REPLACE FUNCTION public.generate_student_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  next_num INT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(student_code FROM 5) AS INT)), 0) + 1
  INTO next_num
  FROM public.students;
  NEW.student_code := 'STU-' || LPAD(next_num::TEXT, 3, '0');
  RETURN NEW;
END;
$$;

-- Fix the overly permissive audit_log INSERT policy by scoping to authenticated user
DROP POLICY IF EXISTS "System can insert audit log" ON public.audit_log;
CREATE POLICY "Authenticated can insert audit log" ON public.audit_log FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
