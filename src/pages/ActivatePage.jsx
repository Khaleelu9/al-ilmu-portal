import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, ShieldAlert } from 'lucide-react';

import { useLang } from '../context/LanguageContext.jsx';
import { Reveal } from '../components/home/EditorialBits.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { requestActivationCode } from '../services/lifecycle.js';

/** Secure family activation — private single-use expiring code only. */
export default function ActivatePage() {
  const { t } = useLang();
  const { isAuthenticated, role, signOut } = useAuth();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const linkingChild = isAuthenticated && role === 'parent';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = linkingChild
        ? { code }
        : { code, email, password, full_name: fullName, student_email: studentEmail };
      const data = await requestActivationCode(payload);
      setResult(data);
      setCode('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const field = 'w-full border border-[#C9C3B6] bg-[#FFFFFF] px-3.5 py-2.5 text-[14px] text-[#17212B] outline-none focus:border-[#0B6E99]';
  const label = 'ed-ui mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#17212B]';

  return (
    <div className="ed-surface-parchment min-h-screen pb-20">
      <div className="mx-auto max-w-[820px] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <Link to="/" className="ed-ui inline-flex items-center gap-2 text-[12px] font-bold text-[#0B6E99] hover:underline">
          <ArrowLeft size={14} aria-hidden="true" />
          {t('apply.back')}
        </Link>

        <Reveal className="mt-8 border-t border-[#162B32] pt-7">
          <p className="ed-eyebrow">{t('activate.index')}</p>
          <h1 className="ed-display mt-3 text-[34px] text-[#162B32] sm:text-[46px]">{t('activate.title')}</h1>
          <p className="ed-body mt-4 max-w-[62ch] text-[15px] ed-muted">{t('activate.lead')}</p>
        </Reveal>

        <Reveal className="mt-10 border border-[#DED9CE] bg-[#FFFFFF] p-6 sm:p-9">
          {isAuthenticated && !linkingChild && (
            <div className="mb-6 border border-[#B08A4A]/50 bg-[#FAF4E6] p-4 text-[13px] text-[#5A431E]">
              <p>{t('activate.noPublicClaim')}</p>
              <button type="button" onClick={signOut} className="mt-2 font-bold underline">
                {linkingChild ? '' : 'Sign out to activate a new parent account'}
              </button>
            </div>
          )}

          {result ? (
            <div>
              <CheckCircle2 size={30} className="text-[#1E6B4F]" aria-hidden="true" />
              <h2 className="ed-display mt-4 text-[24px] text-[#162B32]">{result.message}</h2>
              <p className="ed-body mt-2 text-[13px] ed-muted">
                {t('apply.reference')}: {result.student_name}
              </p>
              {result.student_account && (
                <div className="mt-5 border border-[#0B6E99]/30 bg-[#E8F3F8] p-4 text-[13px] text-[#17212B]">
                  <p className="font-bold">JSS student account prepared (shown once):</p>
                  <p className="mt-1">Email: {result.student_account.email}</p>
                  <p className="mt-1">Temporary password: <code className="font-mono font-bold">{result.student_account.temporary_password}</code></p>
                  <p className="mt-2 text-[12px] text-[#36544A]">Share these details directly with your child. No email has been sent by the site.</p>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {!isAuthenticated && (
                  <Link to="/login" className="ed-ui bg-[#162B32] px-5 py-3 text-[13px] font-bold text-[#F7F5F0]">
                    {t('promo.ctaPortal')}
                  </Link>
                )}
                <Link to="/" className="ed-ui border border-[#162B32] px-5 py-3 text-[13px] font-bold text-[#162B32]">
                  {t('apply.back')}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={label} htmlFor="activationCode">{t('activate.code')} *</label>
                <input
                  id="activationCode"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="AIW-XXXX-XXXX-XXXX"
                  className={`${field} font-mono uppercase tracking-[0.12em]`}
                />
              </div>

              {!linkingChild && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={label} htmlFor="activationEmail">{t('activate.email')} *</label>
                      <input id="activationEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
                    </div>
                    <div>
                      <label className={label} htmlFor="activationName">{t('apply.guardianName')}</label>
                      <input id="activationName" value={fullName} onChange={(e) => setFullName(e.target.value)} className={field} />
                    </div>
                  </div>
                  <div>
                    <label className={label} htmlFor="activationPassword">{t('activate.password')} *</label>
                    <input id="activationPassword" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
                  </div>
                  <div>
                    <label className={label} htmlFor="studentEmail">JSS child’s email (optional — prepares a separate student account)</label>
                    <input id="studentEmail" type="email" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} className={field} />
                    <p className="ed-body mt-1.5 text-[12px] ed-muted">Nursery and Primary 1–5 accounts are parent-only.</p>
                  </div>
                </>
              )}

              {error && (
                <p role="alert" className="border border-red-300 bg-red-50 p-4 text-[13px] text-red-800">{error}</p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="ed-ui inline-flex items-center gap-2 bg-[#0B6E99] px-6 py-3 text-[13px] font-bold text-[#F7F5F0] transition-colors hover:bg-[#162B32] disabled:opacity-50"
              >
                <KeyRound size={15} aria-hidden="true" />
                {busy ? t('activate.submitting') : linkingChild ? t('activate.addSubmit') : t('activate.submit')}
              </button>
            </form>
          )}

          <div className="mt-7 flex items-start gap-2 border-t border-[#DED9CE] pt-5 text-[12px] ed-muted">
            <ShieldAlert size={16} className="mt-0.5 shrink-0 text-[#B08A4A]" aria-hidden="true" />
            <p>{t('activate.notice')} {t('activate.noPublicClaim')}</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
