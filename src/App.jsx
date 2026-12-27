import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { useAuth } from './context/AuthContext.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import TeacherDashboard from './pages/teacher/TeacherDashboard.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

function Protected({ children, allow }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (allow && !allow.includes(role)) {
    return <Navigate to={`/dashboard/${role}`} replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />

      {/* Role-based portal */}
      <Route
        path="/dashboard"
        element={
          <Protected>
            <DashboardLayout />
          </Protected>
        }
      >
        <Route index element={<DashboardHomeRedirect />} />
        <Route path="admin" element={<Protected allow={['admin']}><AdminDashboard /></Protected>} />
        <Route path="teacher" element={<Protected allow={['teacher']}><TeacherDashboard /></Protected>} />
        <Route path="student" element={<Protected allow={['student']}><StudentDashboard /></Protected>} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function DashboardHomeRedirect() {
  const { role } = useAuth();
  return <Navigate to={`/dashboard/${role || 'student'}`} replace />;
}
