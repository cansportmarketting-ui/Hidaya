CREATE POLICY "Teachers can delete assessments"
ON public.academic_assessments FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'teacher'::app_role) OR is_admin(auth.uid()));