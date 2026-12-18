
-- 1. Role enum
CREATE TYPE public.app_role AS ENUM ('super_admin', 'admin', 'academic_coordinator', 'tarbiyah_coordinator', 'teacher', 'parent');

-- 2. User roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Security definer function for role checks
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Helper: check if user has any admin-level role
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('super_admin', 'admin')
  )
$$;

-- 4. Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 5. Students table
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  father_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  address TEXT,
  dob DATE,
  gender TEXT NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female')),
  admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
  class_level TEXT NOT NULL DEFAULT '',
  section TEXT NOT NULL DEFAULT 'A',
  programs TEXT[] NOT NULL DEFAULT ARRAY['academy']::TEXT[],
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'left')),
  emergency_contact TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- 6. Teachers table
CREATE TABLE public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  phone TEXT,
  programs TEXT[] NOT NULL DEFAULT ARRAY['academy']::TEXT[],
  subjects TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;

-- 7. Classes/Groups table
CREATE TABLE public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  program_type TEXT NOT NULL DEFAULT 'academy' CHECK (program_type IN ('academy', 'tarbiyah', 'both')),
  schedule TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;

-- Class-Teacher junction
CREATE TABLE public.class_teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE CASCADE NOT NULL,
  UNIQUE (class_id, teacher_id)
);
ALTER TABLE public.class_teachers ENABLE ROW LEVEL SECURITY;

-- 8. Attendance table
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  class_level TEXT,
  program TEXT NOT NULL DEFAULT 'academy',
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late')),
  remarks TEXT,
  marked_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (date, student_id, program)
);
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- 9. Daily Student Logs
CREATE TABLE public.daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  program TEXT NOT NULL DEFAULT 'academy',
  subject TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  homework TEXT,
  rating INT NOT NULL DEFAULT 3 CHECK (rating BETWEEN 1 AND 5),
  notes TEXT,
  next_target TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;

-- 10. Academic Assessments
CREATE TABLE public.academic_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  test_name TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_marks INT NOT NULL DEFAULT 100,
  obtained_marks INT NOT NULL DEFAULT 0,
  grade TEXT,
  teacher_remarks TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.academic_assessments ENABLE ROW LEVEL SECURITY;

-- 11. Nazra Tracking
CREATE TABLE public.nazra_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_level TEXT,
  last_lesson TEXT,
  tajweed_notes TEXT,
  fluency_rating INT CHECK (fluency_rating BETWEEN 1 AND 5),
  mistakes_count INT DEFAULT 0,
  next_lesson_target TEXT,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.nazra_tracking ENABLE ROW LEVEL SECURITY;

-- 12. Hifz / Surah Tracking
CREATE TABLE public.hifz_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  surah_name TEXT NOT NULL,
  para_number INT,
  target TEXT,
  started_on DATE,
  completed_on DATE,
  sabaq TEXT,
  sabaqi TEXT,
  manzil TEXT,
  mistakes_count INT DEFAULT 0,
  revision_due_date DATE,
  teacher_notes TEXT,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hifz_tracking ENABLE ROW LEVEL SECURITY;

-- 13. Seerat Progress
CREATE TABLE public.seerat_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  topic TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  reflection TEXT,
  assessment_notes TEXT,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  completed_on DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.seerat_progress ENABLE ROW LEVEL SECURITY;

-- 14. Book Reading Program
CREATE TABLE public.books_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT,
  level TEXT,
  category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.books_catalog ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.book_reading_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  book_id UUID REFERENCES public.books_catalog(id) ON DELETE CASCADE NOT NULL,
  start_date DATE,
  finish_date DATE,
  pages_read INT DEFAULT 0,
  summary TEXT,
  teacher_feedback TEXT,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.book_reading_logs ENABLE ROW LEVEL SECURITY;

-- 15. Announcements
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  target_audience TEXT NOT NULL DEFAULT 'all' CHECK (target_audience IN ('all', 'teachers', 'parents')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- 16. Audit Log
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT,
  record_id TEXT,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- 17. Auto-generate student_code
CREATE OR REPLACE FUNCTION public.generate_student_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  next_num INT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(student_code FROM 5) AS INT)), 0) + 1
  INTO next_num
  FROM public.students;
  NEW.student_code := 'STU-' || LPAD(next_num::TEXT, 3, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_generate_student_code
BEFORE INSERT ON public.students
FOR EACH ROW
WHEN (NEW.student_code IS NULL OR NEW.student_code = '')
EXECUTE FUNCTION public.generate_student_code();

-- 18. Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- ============ RLS POLICIES ============

-- user_roles: users can read own, admins can manage
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.is_admin(auth.uid()));

-- profiles: users can read/update own, admins can read all
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can read all profiles" ON public.profiles FOR SELECT USING (public.is_admin(auth.uid()));

-- students: authenticated can read, admins/coordinators can manage
CREATE POLICY "Authenticated can read students" ON public.students FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage students" ON public.students FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Teachers can read students" ON public.students FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'teacher'));

-- teachers: authenticated can read, admins can manage
CREATE POLICY "Authenticated can read teachers" ON public.teachers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage teachers" ON public.teachers FOR ALL USING (public.is_admin(auth.uid()));

-- classes
CREATE POLICY "Authenticated can read classes" ON public.classes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage classes" ON public.classes FOR ALL USING (public.is_admin(auth.uid()));

-- class_teachers
CREATE POLICY "Authenticated can read class_teachers" ON public.class_teachers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage class_teachers" ON public.class_teachers FOR ALL USING (public.is_admin(auth.uid()));

-- attendance: authenticated can read, teachers+admins can insert/update
CREATE POLICY "Authenticated can read attendance" ON public.attendance FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can insert attendance" ON public.attendance FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);
CREATE POLICY "Teachers can update attendance" ON public.attendance FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- daily_logs
CREATE POLICY "Authenticated can read daily_logs" ON public.daily_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can insert daily_logs" ON public.daily_logs FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);
CREATE POLICY "Teachers can update daily_logs" ON public.daily_logs FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- academic_assessments
CREATE POLICY "Authenticated can read assessments" ON public.academic_assessments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage assessments" ON public.academic_assessments FOR ALL TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- nazra_tracking
CREATE POLICY "Authenticated can read nazra" ON public.nazra_tracking FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage nazra" ON public.nazra_tracking FOR ALL TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- hifz_tracking
CREATE POLICY "Authenticated can read hifz" ON public.hifz_tracking FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage hifz" ON public.hifz_tracking FOR ALL TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- seerat_progress
CREATE POLICY "Authenticated can read seerat" ON public.seerat_progress FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage seerat" ON public.seerat_progress FOR ALL TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- books_catalog: anyone authenticated can read, admins manage
CREATE POLICY "Authenticated can read books" ON public.books_catalog FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage books" ON public.books_catalog FOR ALL USING (public.is_admin(auth.uid()));

-- book_reading_logs
CREATE POLICY "Authenticated can read reading logs" ON public.book_reading_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Teachers can manage reading logs" ON public.book_reading_logs FOR ALL TO authenticated USING (
  public.has_role(auth.uid(), 'teacher') OR public.is_admin(auth.uid())
);

-- announcements
CREATE POLICY "Authenticated can read announcements" ON public.announcements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage announcements" ON public.announcements FOR ALL USING (public.is_admin(auth.uid()));

-- audit_log: only admins can read, system inserts
CREATE POLICY "Admins can read audit log" ON public.audit_log FOR SELECT USING (public.is_admin(auth.uid()));
CREATE POLICY "System can insert audit log" ON public.audit_log FOR INSERT TO authenticated WITH CHECK (true);
