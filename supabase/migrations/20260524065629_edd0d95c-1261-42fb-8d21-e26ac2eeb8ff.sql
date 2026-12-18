
-- Master categories
CREATE TABLE public.petty_cash_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'expense' CHECK (type IN ('expense','receipt')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, type)
);

ALTER TABLE public.petty_cash_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read petty_cash_categories"
ON public.petty_cash_categories FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage petty_cash_categories"
ON public.petty_cash_categories FOR ALL TO authenticated
USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- Extend petty_cash for ledger
ALTER TABLE public.petty_cash
  ADD COLUMN entry_type TEXT NOT NULL DEFAULT 'expense' CHECK (entry_type IN ('expense','receipt')),
  ADD COLUMN received_from TEXT;

-- Seed
INSERT INTO public.petty_cash_categories (name, type, sort_order) VALUES
  ('maintenance','expense',1),
  ('cleaning','expense',2),
  ('stationery','expense',3),
  ('food','expense',4),
  ('transport','expense',5),
  ('utilities','expense',6),
  ('other','expense',99),
  ('cash_in_hand','receipt',1),
  ('donation','receipt',2),
  ('refund','receipt',3),
  ('other','receipt',99);
