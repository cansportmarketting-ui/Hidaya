CREATE POLICY "Teachers can delete daily_logs"
ON public.daily_logs FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));