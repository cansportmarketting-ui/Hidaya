CREATE POLICY "Teachers can delete hifz"
ON public.hifz_tracking FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));