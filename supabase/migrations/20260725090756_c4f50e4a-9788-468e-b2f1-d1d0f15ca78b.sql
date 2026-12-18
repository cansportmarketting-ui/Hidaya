
ALTER TABLE public.hifz_tracking ADD COLUMN IF NOT EXISTS created_by uuid DEFAULT auth.uid();
ALTER TABLE public.nazra_tracking ADD COLUMN IF NOT EXISTS created_by uuid DEFAULT auth.uid();
ALTER TABLE public.seerat_progress ADD COLUMN IF NOT EXISTS created_by uuid DEFAULT auth.uid();
ALTER TABLE public.dua_tracking ADD COLUMN IF NOT EXISTS created_by uuid DEFAULT auth.uid();
ALTER TABLE public.hadees_tracking ADD COLUMN IF NOT EXISTS created_by uuid DEFAULT auth.uid();

ALTER TABLE public.students ADD COLUMN IF NOT EXISTS photo_uploaded_by uuid;
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS guardian_nic_uploaded_by uuid;
