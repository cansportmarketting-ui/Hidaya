ALTER TABLE public.feedback
  ADD COLUMN submitter_name text,
  ADD COLUMN submitter_contact text,
  ADD COLUMN submitter_address text,
  ADD COLUMN submitter_affiliation text,
  ADD COLUMN received_by text;