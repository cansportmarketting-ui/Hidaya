
-- Assets table
CREATE TABLE public.assets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  quantity INTEGER NOT NULL DEFAULT 1,
  condition TEXT NOT NULL DEFAULT 'good',
  location TEXT,
  purchase_date DATE,
  purchase_cost NUMERIC(10,2),
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read assets" ON public.assets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage assets" ON public.assets FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- Cleaning reports table
CREATE TABLE public.cleaning_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  area TEXT NOT NULL,
  cleaned_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  remarks TEXT,
  inspected_by TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.cleaning_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read cleaning_reports" ON public.cleaning_reports FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage cleaning_reports" ON public.cleaning_reports FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- Petty cash table
CREATE TABLE public.petty_cash (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  receipt_number TEXT,
  paid_to TEXT,
  approved_by TEXT,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.petty_cash ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read petty_cash" ON public.petty_cash FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage petty_cash" ON public.petty_cash FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));
