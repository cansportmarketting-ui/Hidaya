import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import Teachers from "@/pages/Teachers";
import Attendance from "@/pages/Attendance";
import StaffAttendance from "@/pages/StaffAttendance";
import AttendanceSheet from "@/pages/AttendanceSheet";
import StaffAttendanceSheet from "@/pages/StaffAttendanceSheet";
import DailyLogs from "@/pages/DailyLogs";
import LessonPlans from "@/pages/LessonPlans";
import Login from "@/pages/Login";
import BookReading from "@/pages/BookReading";
import AcademicAssessments from "@/pages/AcademicAssessments";
import Settings from "@/pages/Settings";
import Profile from "@/pages/Profile";
import HifzTracking from "@/pages/HifzTracking";
import SeeratProgress from "@/pages/SeeratProgress";
import NazraTracking from "@/pages/NazraTracking";
import PlaceholderPage from "@/pages/PlaceholderPage";
import Reports from "@/pages/Reports";
import Install from "@/pages/Install";
import AdminModule from "@/pages/AdminModule";
import CenterActivities from "@/pages/CenterActivities";
import ROPlantManagement from "@/pages/ROPlantManagement";
import DuaTracking from "@/pages/DuaTracking";
import HadeesTracking from "@/pages/HadeesTracking";
import TarbiyahMasters from "@/pages/TarbiyahMasters";
import TeacherTraining from "@/pages/TeacherTraining";
import StudentRetention from "@/pages/StudentRetention";
import StudentPromotions from "@/pages/StudentPromotions";
import ProjectBasedLearning from "@/pages/ProjectBasedLearning";
import FeedbackPage from "@/pages/Feedback";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function LayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/install" element={<Install />} />
            <Route path="/" element={<LayoutWrapper><Dashboard /></LayoutWrapper>} />
            <Route path="/students" element={<LayoutWrapper><Students /></LayoutWrapper>} />
            <Route path="/teachers" element={<LayoutWrapper><Teachers /></LayoutWrapper>} />
            <Route path="/attendance" element={<LayoutWrapper><Attendance /></LayoutWrapper>} />
            <Route path="/attendance/staff" element={<LayoutWrapper><StaffAttendance /></LayoutWrapper>} />
            <Route path="/attendance/sheet" element={<LayoutWrapper><AttendanceSheet /></LayoutWrapper>} />
            <Route path="/attendance/staff-sheet" element={<LayoutWrapper><StaffAttendanceSheet /></LayoutWrapper>} />
            <Route path="/daily-logs" element={<LayoutWrapper><DailyLogs /></LayoutWrapper>} />
            <Route path="/lesson-plans" element={<LayoutWrapper><LessonPlans /></LayoutWrapper>} />
            <Route path="/assessments/academic" element={<LayoutWrapper><AcademicAssessments /></LayoutWrapper>} />
            <Route path="/assessments/nazra" element={<LayoutWrapper><NazraTracking /></LayoutWrapper>} />
            <Route path="/assessments/hifz" element={<LayoutWrapper><HifzTracking /></LayoutWrapper>} />
            <Route path="/assessments/seerat" element={<LayoutWrapper><SeeratProgress /></LayoutWrapper>} />
            <Route path="/assessments/dua" element={<LayoutWrapper><DuaTracking /></LayoutWrapper>} />
            <Route path="/assessments/hadees" element={<LayoutWrapper><HadeesTracking /></LayoutWrapper>} />
            <Route path="/assessments/masters" element={<LayoutWrapper><TarbiyahMasters /></LayoutWrapper>} />
            <Route path="/book-reading" element={<LayoutWrapper><BookReading /></LayoutWrapper>} />
            <Route path="/reports" element={<LayoutWrapper><Reports /></LayoutWrapper>} />
            <Route path="/center-activities" element={<LayoutWrapper><CenterActivities /></LayoutWrapper>} />
            <Route path="/ro-plant" element={<LayoutWrapper><ROPlantManagement /></LayoutWrapper>} />
            <Route path="/teacher-training" element={<LayoutWrapper><TeacherTraining /></LayoutWrapper>} />
            <Route path="/student-retention" element={<LayoutWrapper><StudentRetention /></LayoutWrapper>} />
            <Route path="/student-promotions" element={<LayoutWrapper><StudentPromotions /></LayoutWrapper>} />
            <Route path="/pbl" element={<LayoutWrapper><ProjectBasedLearning /></LayoutWrapper>} />
            <Route path="/admin" element={<LayoutWrapper><AdminModule /></LayoutWrapper>} />
            <Route path="/feedback" element={<LayoutWrapper><FeedbackPage /></LayoutWrapper>} />
            <Route path="/announcements" element={<LayoutWrapper><PlaceholderPage title="Announcements" /></LayoutWrapper>} />
            <Route path="/settings" element={<LayoutWrapper><Settings /></LayoutWrapper>} />
            <Route path="/profile" element={<LayoutWrapper><Profile /></LayoutWrapper>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
