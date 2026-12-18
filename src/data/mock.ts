// Mock data for the Hidayah Education Academy system

export interface Student {
  id: string;
  fullName: string;
  fatherName: string;
  phone: string;
  dob: string;
  gender: 'male' | 'female';
  admissionDate: string;
  classLevel: string;
  section: string;
  programs: ('academy' | 'tarbiyah')[];
  status: 'active' | 'inactive' | 'left';
  address?: string;
}

export interface Teacher {
  id: string;
  name: string;
  phone: string;
  programs: ('academy' | 'tarbiyah')[];
  subjects: string[];
  status: 'active' | 'inactive';
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  classLevel: string;
  program: 'academy' | 'tarbiyah';
  status: 'present' | 'absent' | 'late';
  remarks?: string;
  markedBy: string;
}

export interface DailyLog {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  teacherName: string;
  program: 'academy' | 'tarbiyah';
  subject: string;
  topic: string;
  homework?: string;
  rating: number;
  notes?: string;
}

export const students: Student[] = [
  { id: 'STU-001', fullName: 'Ahmed Ali Khan', fatherName: 'Ali Khan', phone: '0300-1234567', dob: '2014-03-15', gender: 'male', admissionDate: '2024-04-01', classLevel: 'Grade 5', section: 'A', programs: ['academy', 'tarbiyah'], status: 'active' },
  { id: 'STU-002', fullName: 'Fatima Zahra', fatherName: 'Muhammad Usman', phone: '0312-9876543', dob: '2013-07-22', gender: 'female', admissionDate: '2024-04-01', classLevel: 'Grade 6', section: 'A', programs: ['academy', 'tarbiyah'], status: 'active' },
  { id: 'STU-003', fullName: 'Bilal Ahmad', fatherName: 'Ahmad Raza', phone: '0333-4567890', dob: '2015-01-10', gender: 'male', admissionDate: '2024-05-15', classLevel: 'Grade 4', section: 'B', programs: ['academy'], status: 'active' },
  { id: 'STU-004', fullName: 'Ayesha Siddiqui', fatherName: 'Siddiq Ahmed', phone: '0321-6543210', dob: '2014-11-05', gender: 'female', admissionDate: '2024-04-01', classLevel: 'Grade 5', section: 'A', programs: ['tarbiyah'], status: 'active' },
  { id: 'STU-005', fullName: 'Hamza Tariq', fatherName: 'Tariq Mehmood', phone: '0345-1112223', dob: '2012-06-18', gender: 'male', admissionDate: '2023-09-01', classLevel: 'Grade 7', section: 'A', programs: ['academy', 'tarbiyah'], status: 'active' },
  { id: 'STU-006', fullName: 'Zainab Noor', fatherName: 'Noor Muhammad', phone: '0301-5556667', dob: '2015-09-30', gender: 'female', admissionDate: '2024-06-01', classLevel: 'Grade 3', section: 'A', programs: ['academy', 'tarbiyah'], status: 'active' },
  { id: 'STU-007', fullName: 'Usman Ghani', fatherName: 'Ghani Abbas', phone: '0311-8889990', dob: '2013-02-14', gender: 'male', admissionDate: '2024-04-01', classLevel: 'Grade 6', section: 'B', programs: ['academy'], status: 'inactive' },
  { id: 'STU-008', fullName: 'Maryam Bibi', fatherName: 'Rashid Ali', phone: '0322-3334445', dob: '2014-12-25', gender: 'female', admissionDate: '2024-04-01', classLevel: 'Grade 5', section: 'B', programs: ['academy', 'tarbiyah'], status: 'active' },
];

export const teachers: Teacher[] = [
  { id: 'TCH-001', name: 'Ustadh Khalid Mahmood', phone: '0300-1111111', programs: ['academy'], subjects: ['Math', 'Science'], status: 'active' },
  { id: 'TCH-002', name: 'Ustadha Hafsa Begum', phone: '0312-2222222', programs: ['tarbiyah'], subjects: ['Nazra', 'Hifz'], status: 'active' },
  { id: 'TCH-003', name: 'Ustadh Zubair Ahmed', phone: '0333-3333333', programs: ['academy', 'tarbiyah'], subjects: ['Urdu', 'Seerat'], status: 'active' },
  { id: 'TCH-004', name: 'Ustadha Amina Khatoon', phone: '0321-4444444', programs: ['academy'], subjects: ['English', 'Social Studies'], status: 'active' },
  { id: 'TCH-005', name: 'Qari Abdullah', phone: '0345-5555555', programs: ['tarbiyah'], subjects: ['Hifz', 'Tajweed'], status: 'active' },
];

export const todayAttendance: AttendanceRecord[] = [
  { id: 'ATT-001', date: '2026-03-02', studentId: 'STU-001', studentName: 'Ahmed Ali Khan', classLevel: 'Grade 5', program: 'academy', status: 'present', markedBy: 'Ustadh Khalid' },
  { id: 'ATT-002', date: '2026-03-02', studentId: 'STU-002', studentName: 'Fatima Zahra', classLevel: 'Grade 6', program: 'academy', status: 'present', markedBy: 'Ustadh Khalid' },
  { id: 'ATT-003', date: '2026-03-02', studentId: 'STU-003', studentName: 'Bilal Ahmad', classLevel: 'Grade 4', program: 'academy', status: 'absent', remarks: 'Sick leave', markedBy: 'Ustadha Amina' },
  { id: 'ATT-004', date: '2026-03-02', studentId: 'STU-005', studentName: 'Hamza Tariq', classLevel: 'Grade 7', program: 'academy', status: 'late', remarks: 'Arrived 15 min late', markedBy: 'Ustadh Zubair' },
  { id: 'ATT-005', date: '2026-03-02', studentId: 'STU-006', studentName: 'Zainab Noor', classLevel: 'Grade 3', program: 'tarbiyah', status: 'present', markedBy: 'Ustadha Hafsa' },
];

export const recentLogs: DailyLog[] = [
  { id: 'LOG-001', date: '2026-03-02', studentId: 'STU-001', studentName: 'Ahmed Ali Khan', teacherName: 'Ustadh Khalid', program: 'academy', subject: 'Math', topic: 'Fractions - Addition', homework: 'Ex 5.2 Q1-10', rating: 4, notes: 'Good progress' },
  { id: 'LOG-002', date: '2026-03-02', studentId: 'STU-001', studentName: 'Ahmed Ali Khan', teacherName: 'Ustadha Hafsa', program: 'tarbiyah', subject: 'Nazra', topic: 'Surah Al-Baqarah pg 12-13', rating: 3, notes: 'Needs tajweed improvement on makhaarij' },
  { id: 'LOG-003', date: '2026-03-02', studentId: 'STU-002', studentName: 'Fatima Zahra', teacherName: 'Ustadha Amina', program: 'academy', subject: 'English', topic: 'Essay Writing - My School', homework: 'Write 200 words essay', rating: 5, notes: 'Excellent writing skills' },
  { id: 'LOG-004', date: '2026-03-02', studentId: 'STU-005', studentName: 'Hamza Tariq', teacherName: 'Qari Abdullah', program: 'tarbiyah', subject: 'Hifz', topic: 'Surah Yasin - Ayat 1-20 revision', rating: 4, notes: 'Manzil strong, sabaq needs repeat' },
  { id: 'LOG-005', date: '2026-03-01', studentId: 'STU-006', studentName: 'Zainab Noor', teacherName: 'Ustadh Zubair', program: 'tarbiyah', subject: 'Seerat', topic: 'Hijrah to Madinah', rating: 5, notes: 'Participated actively in discussion' },
];

export const dashboardStats = {
  totalStudents: 156,
  activeStudents: 142,
  todayAttendancePercent: 91,
  logsSubmittedToday: 47,
  teachersActive: 12,
  booksCompletedThisMonth: 23,
  avgAcademicScore: 78,
  hifzMilestones: 8,
};

export const classLevels = ['KG1', 'KG2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];
export const academySubjects = ['Urdu', 'English', 'Math', 'Science', 'Social Studies', 'Islamiyat'];
export const tarbiyahModules = ['Nazra', 'Hifz', 'Seerat', 'Book Reading', 'Dua', 'Hadees'];
export const ratingLabels = ['', 'Needs Improvement', 'Below Average', 'Average', 'Good', 'Excellent'];
