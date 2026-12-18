
-- Create a function to generate unique student codes
CREATE OR REPLACE FUNCTION public.generate_student_code()
RETURNS TRIGGER AS $$
DECLARE
  next_num INTEGER;
  new_code TEXT;
BEGIN
  -- Get the next number based on existing codes
  SELECT COALESCE(MAX(
    CASE WHEN student_code ~ '^STU-[0-9]+$' 
    THEN CAST(SUBSTRING(student_code FROM 5) AS INTEGER) 
    ELSE 0 END
  ), 0) + 1 INTO next_num FROM public.students;
  
  new_code := 'STU-' || LPAD(next_num::TEXT, 4, '0');
  
  -- Handle edge case where code already exists
  WHILE EXISTS (SELECT 1 FROM public.students WHERE student_code = new_code) LOOP
    next_num := next_num + 1;
    new_code := 'STU-' || LPAD(next_num::TEXT, 4, '0');
  END LOOP;
  
  NEW.student_code := new_code;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger to auto-generate student code before insert
CREATE TRIGGER trigger_generate_student_code
BEFORE INSERT ON public.students
FOR EACH ROW
EXECUTE FUNCTION public.generate_student_code();
