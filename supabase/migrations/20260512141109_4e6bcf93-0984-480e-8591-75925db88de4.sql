
CREATE TABLE public.seerat_topics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  category TEXT,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.seerat_topics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read seerat_topics" ON public.seerat_topics FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage seerat_topics" ON public.seerat_topics FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE TABLE public.hadees_catalog (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hadees_text TEXT NOT NULL,
  reference TEXT,
  category TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hadees_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read hadees_catalog" ON public.hadees_catalog FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage hadees_catalog" ON public.hadees_catalog FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE TABLE public.dua_catalog (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'daily',
  arabic_text TEXT,
  translation TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.dua_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read dua_catalog" ON public.dua_catalog FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage dua_catalog" ON public.dua_catalog FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

-- Seed common items
INSERT INTO public.seerat_topics (title, category, sort_order) VALUES
('Birth of Prophet ﷺ', 'Early Life', 10),
('Childhood in Makkah', 'Early Life', 20),
('First Revelation', 'Prophethood', 30),
('Early Years of Dawah', 'Prophethood', 40),
('Migration to Abyssinia', 'Prophethood', 50),
('Boycott of Banu Hashim', 'Prophethood', 60),
('Year of Sorrow', 'Prophethood', 70),
('Israa and Mi''raj', 'Prophethood', 80),
('Hijrah to Madinah', 'Madinah Era', 90),
('Battle of Badr', 'Madinah Era', 100),
('Battle of Uhud', 'Madinah Era', 110),
('Battle of the Trench', 'Madinah Era', 120),
('Treaty of Hudaybiyyah', 'Madinah Era', 130),
('Conquest of Makkah', 'Madinah Era', 140),
('Farewell Pilgrimage', 'Madinah Era', 150),
('Passing of the Prophet ﷺ', 'Madinah Era', 160);

INSERT INTO public.dua_catalog (name, category, sort_order) VALUES
('Dua before eating', 'food', 10),
('Dua after eating', 'food', 20),
('Dua before sleeping', 'daily', 30),
('Dua upon waking up', 'daily', 40),
('Dua entering the bathroom', 'daily', 50),
('Dua leaving the bathroom', 'daily', 60),
('Dua entering the home', 'daily', 70),
('Dua leaving the home', 'daily', 80),
('Dua before wudu', 'salah', 90),
('Dua after wudu', 'salah', 100),
('Dua entering the masjid', 'salah', 110),
('Dua leaving the masjid', 'salah', 120),
('Dua of travel', 'travel', 130),
('Dua mounting a vehicle', 'travel', 140),
('Morning Adhkar', 'morning/evening', 150),
('Evening Adhkar', 'morning/evening', 160),
('Sayyid al-Istighfar', 'other', 170),
('Dua of Qunoot', 'salah', 180);

INSERT INTO public.hadees_catalog (hadees_text, reference, category, sort_order) VALUES
('Actions are judged by intentions.', 'Bukhari #1', 'Foundations', 10),
('None of you truly believes until he loves for his brother what he loves for himself.', 'Bukhari #13', 'Manners', 20),
('The best among you are those who have the best manners and character.', 'Bukhari #3559', 'Manners', 30),
('A good word is charity.', 'Bukhari #2989', 'Manners', 40),
('Smiling at your brother is charity.', 'Tirmidhi #1956', 'Manners', 50),
('Whoever believes in Allah and the Last Day, let him speak good or remain silent.', 'Bukhari #6018', 'Manners', 60),
('Cleanliness is half of faith.', 'Muslim #223', 'Worship', 70),
('Pray as you have seen me praying.', 'Bukhari #631', 'Worship', 80);
