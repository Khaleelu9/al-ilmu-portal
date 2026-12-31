import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';

import Logo from '../components/common/Logo.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import SetupGate from '../components/common/SetupGate.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { requestPasswordReset } from '../services/auth.js';
import { useToast } from '../components/common/Toast.jsx';
import { schoolInfo } from '../data/mockData.js';

/**
 * Central administrator sign-in — Supabase Auth email + password.
 * No demo accounts: the only way in is a real provisioned account.
 */
function roleHome(role) {
  return ({ admin: '/dashboard', teacher: '/teacher', parent: '/parent', student: '/student' })[role] || null;
}

export default function LoginPage() {
  const { configured, isAuthenticated, user, initialising, signIn } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);

  if (!configured) return <SetupGate />;

  if (!initialising && isAuthenticated) {
    const destination = roleHome(user?.role);
    return <Navigate to={destination || '/'} replace />;
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const profile = await signIn(email, password);
      if (!profile?.role || !roleHome(profile.role)) {
        setError('Your account has not been assigned a school role yet. Contact the school administrator.');
        setBusy(false);
        return;
      }
      toast.push('Welcome back.');
      navigate(roleHome(profile.role), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function handleForgot(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
      toast.push('Reset link sent — check your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gradient-page texture-dots relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle compact />
      </div>

      <div className="glass-strong w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Logo size={54} />
          <div className="min-w-0">
            <p className="truncate font-display text-base font-extrabold text-navy">
              {schoolInfo.badgeName}
            </p>
            <p className="arabic truncate text-[13px] text-navy/85" lang="ar" dir="rtl">
              {schoolInfo.nameArabic}
            </p>
          </div>
        </div>

        <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-tint px-3 py-1.5 text-[12px] font-extrabold uppercase tracking-wide text-gold-strong ring-1 ring-gold/40">
          <ShieldCheck size={14} strokeWidth={2.6} aria-hidden="true" />
          School Portal Access
        </span>

        <h1 className="mt-3 text-2xl font-extrabold text-ink">Sign in to the portal</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
          One secure login for the whole school — students, staff, classes and sessions.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200"
          >
            {error}
          </p>
        )}

        {forgot ? (
          sent ? (
            <div className="mt-5 rounded-xl bg-emerald-tint px-4 py-4 ring-1 ring-emerald/40">
              <p className="text-sm font-bold text-emerald-strong">Reset link sent.</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">
                Open the email and follow the link <strong>in this same browser</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setForgot(false);
                  setSent(false);
                }}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-navy underline"
              >
                <ArrowLeft size={15} /> Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgot} className="mt-5 flex flex-col gap-4">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-bold text-ink">
                  Account email
                </span>
                <span className="relative block">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-2"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    autoComplete="email"
                    placeholder="you@school.org"
                    className="w-full rounded-xl border border-line bg-surface py-3 pl-10 pr-4 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
                  />
                </span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-navy px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-navy-dark disabled:opacity-60"
              >
                {busy ? 'Sending…' : 'Send reset link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setForgot(false);
                  setSent(false);
                  setError('');
                }}
                className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-navy hover:underline"
              >
                <ArrowLeft size={15} /> Back to sign in
              </button>
            </form>
          )
        ) : (
          <form onSubmit={handleSignIn} className="mt-5 flex flex-col gap-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-bold text-ink">Email</span>
              <span className="relative block">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-2"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@school.org"
                  className="w-full rounded-xl border border-line bg-surface py-3 pl-10 pr-4 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 flex items-center justify-between gap-2 text-[13px] font-bold text-ink">
                Password
                <button
                  type="button"
                  onClick={() => setForgot(true)}
                  className="text-[12px] font-bold text-navy underline hover:text-emerald-strong"
                >
                  Forgot password?
                </button>
              </span>
              <span className="relative block">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-2"
                  aria-hidden="true"
                />
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-line bg-surface py-3 pl-10 pr-11 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink-2 hover:bg-surface-2"
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="mt-1 w-full rounded-xl bg-navy px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-navy-dark disabled:opacity-60"
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:underline"
          >
            <ArrowLeft size={15} /> Back to website
          </Link>
          <Link
            to="/activate"
            className="text-sm font-bold text-navy hover:underline"
          >
            Activate a family account
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-2">
            <KeyRound size={14} className="text-emerald" aria-hidden="true" />
            Supabase Auth
          </span>
        </div>
      </div>
    </div>
  );
}
