import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  IdCard,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { db, errorMessage } from '../lib/supabase.js';
import { updatePassword } from '../services/auth.js';
import { useToast } from '../components/common/Toast.jsx';
import { schoolInfo } from '../data/mockData.js';

/** Administrator account profile — real Supabase Auth + profiles row. */
export default function ProfilePage() {
  const { user, session } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    if (user) setFullName(user.name === user.email ? '' : user.name);
  }, [user]);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await db()
        .from('profiles')
        .update({ full_name: fullName.trim() || null, phone: phone.trim() || null })
        .eq('id', user.id);
      if (error) throw new Error(errorMessage(error, 'Could not save your profile.'));
      toast.push('Profile updated.');
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.push('Use at least 8 characters.', { tone: 'info' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.push('The two passwords do not match.', { tone: 'info' });
      return;
    }
    setChangingPw(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      toast.push('Password changed.');
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setChangingPw(false);
    }
  }

  const rows = [
    { icon: IdCard, label: 'Account ID', value: user?.id },
    { icon: ShieldCheck, label: 'Role', value: user?.roleLabel },
    { icon: Mail, label: 'Email', value: user?.email },
    { icon: Phone, label: 'Phone', value: phone || '—' },
    {
      icon: CalendarDays,
      label: 'Member since',
      value: session?.user?.created_at
        ? new Date(session.user.created_at).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : '—',
    },
    { icon: MapPin, label: 'School', value: schoolInfo.address.full },
    { icon: UserRound, label: 'School phone', value: schoolInfo.phone },
  ];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Link
        to="/dashboard"
        className="inline-flex w-fit items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-surface-2"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to dashboard
      </Link>

      <section className="glass-panel overflow-hidden rounded-3xl">
        <div className="gradient-page px-5 py-7 text-center sm:px-8">
          <span className="mx-auto inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-white font-display text-2xl font-extrabold text-navy ring-4 ring-white/40">
            {user?.initials}
          </span>
          <h1 className="mt-3.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {user?.name}
          </h1>
          <p className="mt-1 text-sm font-semibold text-white/90">{user?.email}</p>

          <div className="mt-3.5 flex flex-wrap justify-center gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1.5 text-[12px] font-extrabold text-white ring-1 ring-white/40">
              {user?.roleLabel}
            </span>
            <span className="rounded-full bg-gold px-3 py-1.5 text-[12px] font-extrabold text-navy-dark ring-1 ring-white/30">
              Full portal access
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-start gap-3 rounded-xl border border-line bg-surface px-3.5 py-3"
              >
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy/10 text-navy">
                  <r.icon size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-2">
                    {r.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-[13.5px] font-semibold text-ink">
                    {r.value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* edit details */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <h2 className="text-[15px] font-extrabold text-ink">Account details</h2>
        <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Display name</span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Central Administrator"
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Phone</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              placeholder="0803 000 0000"
              className={inputCls}
            />
          </label>
          <div className="sm:col-span-2 sm:flex sm:justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-extrabold text-white transition hover:bg-navy-dark disabled:opacity-60"
            >
              {saving ? (
                'Saving…'
              ) : (
                <>
                  <Save size={16} strokeWidth={2.4} aria-hidden="true" /> Save details
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* change password */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-ink">
          <KeyRound size={17} className="text-gold" aria-hidden="true" /> Change password
        </h2>
        <form onSubmit={changePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">New password</span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Confirm password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              placeholder="Repeat it"
              className={inputCls}
            />
          </label>
          <div className="sm:col-span-2 sm:flex sm:justify-end">
            <button
              type="submit"
              disabled={changingPw}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald px-6 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-strong disabled:opacity-60"
            >
              {changingPw ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

const inputCls =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none transition focus:border-emerald';
