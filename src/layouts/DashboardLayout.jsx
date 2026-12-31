import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar.jsx';
import DashboardHeader from '../components/dashboard/DashboardHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Shared shell for /dashboard/*.
 * Deep-blue gradient background with a collapsible frosted sidebar,
 * a glass top header, and the page content on top.
 */
export default function DashboardLayout() {
  const { isAuthenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div dir="ltr" className="min-h-screen gradient-page texture-dots text-slate-900">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`transition-all duration-300 ${
          collapsed ? 'lg:pl-[84px]' : 'lg:pl-[268px]'
        }`}
      >
        <DashboardHeader
          onOpenMobile={() => setMobileOpen(true)}
          collapsed={collapsed}
        />

        <main className="px-4 sm:px-6 lg:px-8 pb-14 pt-5">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet context={{ collapsed }} />
          </div>
        </main>
      </div>

      {/* Mobile scrim */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-brand-blue-dark/50 backdrop-blur-sm lg:hidden"
        />
      )}
    </div>
  );
}
