import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';

import Logo from '../components/common/Logo.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { requestPasswordReset, updatePassword } from '../services/auth.js';
import { useToast } from '../components/common/Toast.jsx';
import { schoolInfo } from '../data/mockData.js';

/**
 * Two jobs, one route:
 *  - `recovery` mode (Supabase sent the admin a reset link) → set a new password
 *  - plain mode → request a reset link by email
 *
 * The PKCE code lives in localStorage, so the link must be opened in the same
 * browser that requested it. Both branches say so.
 */
export default function ResetPasswordPage() {
  const { configured, recovery, clearRecovery } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const mode = recovery ? 'set' : 'request';

  async function handleRequest(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
      toast.push('Password reset link sent — check your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSet(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Use at least 8 characters for the new password.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await updatePassword(password);
      clearRecovery();
      toast.push('Password updated — you are signed in.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <div className="glass-panel max-w-md rounded-2xl p-7 text-center">
          <h1 className="text-xl font-extrabold text-ink">Backend not connected</h1>
          <p className="mt-2 text-sm text-ink-2">
            Password recovery needs the Supabase keys. See the setup guide on the login page.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white"
          >
            <ArrowLeft size={16} /> Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="gradient-page texture-dots relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4">
        <ThemeToggle compact />
      </div>

      <div className="glass-strong w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Logo size={52} />
          <div className="min-w-0">
            <p className="truncate font-display text-base font-extrabold text-navy">
              {schoolInfo.badgeName}
            </p>
            <p className="arabic truncate text-[13px] text-navy/80" lang="ar" dir="rtl">
              {schoolInfo.nameArabic}
            </p>
          </div>
        </div>

        <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-tint px-3 py-1.5 text-[12px] font-extrabold uppercase tracking-wide text-gold-strong ring-1 ring-gold/40">
          <KeyRound size={14} strokeWidth={2.6} aria-hidden="true" />
          {mode === 'set' ? 'Choose a new password' : 'Reset your password'}
        </span>

        <h1 className="mt-3 text-2xl font-extrabold text-ink">
          {mode === 'set' ? 'Set a new password' : 'Forgot your password?'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          {mode === 'set'
            ? 'Enter a new password for the central administrator account.'
            : 'Enter the administrator email and we will send a reset link.'}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200"
          >
            {error}
          </p>
        )}

        {sent ? (
          <div className="mt-5 rounded-xl bg-emerald-tint px-4 py-4 ring-1 ring-emerald/40">
            <p className="text-sm font-bold text-emerald-strong">Link sent.</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">
              Open the email and follow the link <strong>in this same browser</strong> — the
              security code only works where you requested it.
            </p>
            <Link
              to="/login"
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-navy underline"
            >
              <ArrowLeft size={15} /> Back to login
            </Link>
          </div>
        ) : mode === 'set' ? (
          <form onSubmit={handleSet} className="mt-5 flex flex-col gap-4">
            <Field label="New password">
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoFocus
                  className="w-full rounded-xl border border-line bg-surface px-4 py-3 pr-11 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink-2 hover:bg-surface-2"
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>

            <Field label="Confirm new password">
              <input
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
                placeholder="Repeat it"
              />
            </Field>

            <button
              type="submit"
              disabled={busy}
              className="mt-1 w-full rounded-xl bg-navy px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-navy-dark disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save password'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequest} className="mt-5 flex flex-col gap-4">
            <Field label="Administrator email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                autoComplete="email"
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
                placeholder="you@school.org"
              />
            </Field>

            <button
              type="submit"
              disabled={busy}
              className="mt-1 w-full rounded-xl bg-navy px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-navy-dark disabled:opacity-60"
            >
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:underline"
          >
            <ArrowLeft size={15} /> Back to login
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-2">
            <ShieldCheck size={14} className="text-emerald" aria-hidden="true" />
            Supabase Auth
          </span>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-bold text-ink">{label}</span>
      {children}
    </label>
  );
}
