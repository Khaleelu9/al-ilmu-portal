import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { useAuth } from './context/AuthContext.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import SetupGate from './components/common/SetupGate.jsx';

import LandingPage from './pages/LandingPage.jsx';
import ApplyPage from './pages/ApplyPage.jsx';
import ActivatePage from './pages/ActivatePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import RolePortalPage from './pages/RolePortalPage.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdmissionsPage from './pages/admin/AdmissionsPage.jsx';
import StudentsPage from './pages/admin/StudentsPage.jsx';
import StudentProfilePage from './pages/admin/StudentProfilePage.jsx';
import StaffPage from './pages/admin/StaffPage.jsx';
import ClassesPage from './pages/admin/ClassesPage.jsx';
import AttendancePage from './pages/admin/AttendancePage.jsx';
import TimetablePage from './pages/admin/TimetablePage.jsx';
import AccountsPage from './pages/admin/AccountsPage.jsx';
import OperationsPage from './pages/admin/OperationsPage.jsx';

/**
 * Route guard.
 *  - not signed in      → /login
 *  - Supabase missing   → setup gate (the public site still works)
 *  - wrong role         → a clear access-denied screen, never a silent 404
 */
function Protected({ children, allow }) {
  const { configured, isAuthenticated, initialising, role, signOut } = useAuth();
  const location = useLocation();

  if (initialising) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <p className="text-sm font-semibold text-ink-2">Checking your session…</p>
      </div>
    );
  }

  if (!configured) return <SetupGate />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (allow && !allow.includes(role)) {
    return <RoleDenied role={role} onSignOut={signOut} />;
  }

  return children;
}

function RoleDenied({ role, onSignOut }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="glass-panel w-full max-w-md rounded-2xl p-7 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-strong">
          Signed in as {role || 'unknown role'}
        </p>
        <h1 className="mt-2 text-xl font-extrabold text-ink">Access not authorised</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-2">
          This account does not have permission to open this portal. Contact the school administrator if you believe this is a mistake.
        </p>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-5 w-full rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-dark"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/apply" element={<ApplyPage />} />
        <Route path="/activate" element={<ActivatePage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Separate least-privilege portals for provisioned school accounts */}
      <Route path="/teacher" element={<Protected allow={['teacher']}><RolePortalPage /></Protected>} />
      <Route path="/parent" element={<Protected allow={['parent']}><RolePortalPage /></Protected>} />
      <Route path="/student" element={<Protected allow={['student']}><RolePortalPage /></Protected>} />

      {/* Central administrator portal — Phase 1 is admin-only */}
      <Route
        path="/dashboard"
        element={
          <Protected allow={['admin']}>
            <DashboardLayout />
          </Protected>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="admissions" element={<AdmissionsPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/new" element={<StudentsPage mode="register" />} />
        <Route path="students/:id" element={<StudentProfilePage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="accounts" element={<AccountsPage />} />
        <Route path="operations" element={<OperationsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
