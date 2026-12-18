CREATE POLICY "System can insert profiles"
ON public.profiles FOR INSERT
WITH CHECK (true);