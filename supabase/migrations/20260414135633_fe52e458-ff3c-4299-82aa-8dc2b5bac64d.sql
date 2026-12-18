CREATE POLICY "Teachers can delete nazra"
ON public.nazra_tracking
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));