
-- Add columns to students table
ALTER TABLE public.students
  ADD COLUMN mother_name TEXT DEFAULT '',
  ADD COLUMN photo_url TEXT,
  ADD COLUMN guardian_nic_url TEXT;

-- Create storage bucket for student files
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-files', 'student-files', true);

-- Storage policies
CREATE POLICY "Authenticated can view student files"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'student-files');

CREATE POLICY "Admins can upload student files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'student-files' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update student files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'student-files' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete student files"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'student-files' AND is_admin(auth.uid()));
