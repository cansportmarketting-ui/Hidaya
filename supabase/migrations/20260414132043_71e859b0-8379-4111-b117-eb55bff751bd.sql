CREATE POLICY "Teachers can delete attendance"
ON public.attendance FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));