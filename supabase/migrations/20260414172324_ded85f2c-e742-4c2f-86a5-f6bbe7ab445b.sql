
-- RO Plant Sales table
CREATE TABLE public.ro_plant_sales (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_name TEXT NOT NULL DEFAULT '',
  gallons_sold NUMERIC NOT NULL DEFAULT 0,
  rate_per_gallon NUMERIC NOT NULL DEFAULT 0,
  total_amount NUMERIC NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'paid',
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ro_plant_sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read ro_plant_sales" ON public.ro_plant_sales FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage ro_plant_sales" ON public.ro_plant_sales FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- RO Plant Expenses table
CREATE TABLE public.ro_plant_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  category TEXT NOT NULL DEFAULT 'other',
  description TEXT NOT NULL DEFAULT '',
  amount NUMERIC NOT NULL DEFAULT 0,
  vendor TEXT,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ro_plant_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read ro_plant_expenses" ON public.ro_plant_expenses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage ro_plant_expenses" ON public.ro_plant_expenses FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));
