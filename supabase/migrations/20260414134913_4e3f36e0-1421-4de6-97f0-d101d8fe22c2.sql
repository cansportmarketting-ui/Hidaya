CREATE POLICY "Teachers can delete seerat"
ON public.seerat_progress
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));