import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  GraduationCap,
  Presentation,
  ShieldCheck,
} from 'lucide-react';

import Logo from '../components/common/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { schoolInfo, demoAccounts } from '../data/mockData.js';
import { handleLogoError, LOGO_PRIMARY } from '../lib/logo.js';

const ROLES = [
  { id: 'student', label: 'Student / Parent', icon: GraduationCap, hint: 'Results, attendance & timetable' },
  { id: 'teacher', label: 'Teacher', icon: Presentation, hint: 'Attendance & CA/exam grades' },
  { id: 'admin', label: 'Admin', icon: ShieldCheck, hint: 'Users, sessions & announcements' },
];

export default function LoginPage() {
  const { isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const selected = ROLES.find((r) => r.id === role);
  const account = demoAccounts[role];

  const handleDemoLogin = () => {
    signIn(role);
    const from = location.state?.from || `/dashboard/${role}`;
    navigate(from, { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Phase 1: no backend auth — validate the shape, then run the demo login.
    if (!identifier.trim() || !password.trim()) {
      setError('Enter your email/ID and password, or use the demo login below.');
      return;
    }
    setError('');
    handleDemoLogin();
  };

  return (
    <div className="relative min-h-screen overflow-hidden gradient-page texture-dots">
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-brand-sky/45 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-brand-gold/25 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen flex-col px-4 py-6 sm:px-6 lg:px-8">
        {/* back link */}
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-3.5 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to site
        </Link>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[440px]">
            {/* Frosted login card */}
            <div className="glass-strong rounded-[26px] p-5 sm:p-7">
              {/* Brand */}
              <div className="flex flex-col items-center text-center">
                <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_16px_38px_-18px_rgba(3,20,36,0.8)] ring-2 ring-brand-gold/60">
                  <img
                    src={LOGO_PRIMARY}
                    alt={`${schoolInfo.badgeName} crest`}
                    onError={handleLogoError}
                    className="h-full w-full object-contain"
                  />
                </span>

                <h1 className="mt-4 font-display text-xl font-extrabold text-brand-blue-dark sm:text-2xl">
                  School Portal
                </h1>
                <p className="arabic text-base text-brand-blue/80" lang="ar">
                  {schoolInfo.nameArabic}
                </p>
                <p className="mt-1 text-[13px] font-semibold text-slate-500">
                  {schoolInfo.badgeName}
                </p>
              </div>

              {/* Role tabs */}
              <div
                role="tablist"
                aria-label="Choose portal role"
                className="mt-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/60 bg-white/55 p-1.5 backdrop-blur-md"
              >
                {ROLES.map((r) => {
                  const Icon = r.icon;
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setRole(r.id);
                        setError('');
                      }}
                      className={`flex flex-col items-center gap-1 rounded-xl px-1.5 py-2.5 text-[11px] font-bold transition sm:text-xs ${
                        active
                          ? 'bg-gradient-to-br from-brand-blue to-brand-sky text-white shadow-[0_10px_22px_-12px_rgba(15,76,129,0.95)]'
                          : 'text-slate-600 hover:bg-white/80'
                      }`}
                    >
                      <Icon size={16} strokeWidth={2.3} aria-hidden="true" />
                      <span className="leading-tight">{r.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-center text-[12px] text-slate-500">{selected.hint}</p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5">
                <Field
                  id="identifier"
                  label="Email or Student ID"
                  type="text"
                  value={identifier}
                  onChange={setIdentifier}
                  placeholder={account.email}
                  autoComplete="username"
                />

                <Field
                  id="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={setPassword}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="rounded-md p-1 text-slate-400 transition hover:text-brand-blue"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />

                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#0F4C81]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setError('Password reset will go live with the backend (Phase 2).')
                    }
                    className="font-semibold text-brand-orange hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                {error && (
                  <p className="rounded-xl bg-orange-50 px-3.5 py-2.5 text-[13px] font-medium text-brand-orange ring-1 ring-brand-orange/25">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-5 py-3.5 text-sm font-bold text-white shadow-[0_16px_34px_-16px_rgba(15,76,129,0.95)] transition hover:brightness-110 sm:text-base"
                >
                  Sign in as {selected.label}
                </button>
              </form>

              {/* Demo entry for Phase 1 testing */}
              <button
                type="button"
                onClick={handleDemoLogin}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-gold/70 bg-amber-50/80 px-5 py-3 text-sm font-extrabold text-amber-700 transition hover:bg-amber-50"
              >
                <KeyRound size={16} strokeWidth={2.5} aria-hidden="true" />
                Demo login → {selected.label} dashboard
              </button>

              <p className="mt-3 text-center text-[11.5px] leading-snug text-slate-400">
                Phase 1 uses mock accounts. No password is checked yet — the backend connects in
                Phase 2.
              </p>
            </div>

            <p className="mt-5 text-center text-[13px] text-white/75">
              {schoolInfo.motto.en} ·{' '}
              <a href={schoolInfo.phoneHref} className="font-bold text-brand-gold hover:underline">
                {schoolInfo.phone}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, type, value, onChange, placeholder, autoComplete, trailing }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[12px] font-bold uppercase tracking-[0.1em] text-slate-500"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-white/70 bg-white/80 px-4 py-3 pr-10 text-sm text-slate-800 placeholder:text-slate-400 backdrop-blur-md transition outline-none focus:border-brand-sky focus:ring-2 focus:ring-brand-sky/35"
        />
        {trailing && <span className="absolute inset-y-0 right-2.5 flex items-center">{trailing}</span>}
      </div>
    </div>
  );
}
