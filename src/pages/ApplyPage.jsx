import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';

import { useLang } from '../context/LanguageContext.jsx';
import { Reveal } from '../components/home/EditorialBits.jsx';
import { isSupabaseConfigured } from '../lib/supabase.js';
import { getPublicStructure, submitApplication } from '../services/lifecycle.js';

const INITIAL = {
  childFullName: '', childArabicName: '', gender: '', dateOfBirth: '',
  previousSchool: '', medicalInfo: '', requestedSectionId: '', requestedClassId: '',
  guardianName: '', guardianPhone: '', guardianEmail: '', residentialAddress: '',
};

/** Public admission application — creates a PENDING review record only. */
export default function ApplyPage() {
  const { t, isRtl } = useLang();
  const [form, setForm] = useState(INITIAL);
  const [structure, setStructure] = useState({ sections: [], classes: [], source: 'seed' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let alive = true;
    getPublicStructure().then((data) => { if (alive) setStructure(data); });
    return () => { alive = false; };
  }, []);

  const availableClasses = useMemo(() => {
    if (!form.requestedSectionId) return [];
    return structure.classes.filter((c) => c.section_id === form.requestedSectionId);
  }, [form.requestedSectionId, structure.classes]);

  const canSubmit = isSupabaseConfigured && structure.source === 'database';

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.childFullName.trim() || !form.guardianName.trim() || !form.guardianPhone.trim()) {
      setError(isRtl ? 'يرجى إكمال الحقول المطلوبة.' : 'Please complete the required fields.');
      return;
    }
    setBusy(true);
    try {
      const saved = await submitApplication(form);
      setResult(saved);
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
      <div className="mx-auto max-w-[1000px] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <Link to="/" className="ed-ui inline-flex items-center gap-2 text-[12px] font-bold text-[#0B6E99] hover:underline">
          <ArrowLeft size={14} aria-hidden="true" />
          {t('apply.back')}
        </Link>

        <Reveal className="mt-8 border-t border-[#162B32] pt-7">
          <p className="ed-eyebrow">{t('apply.index')}</p>
          <h1 className="ed-display mt-3 text-[34px] text-[#162B32] sm:text-[46px]">{t('apply.title')}</h1>
          <p className="ed-body mt-4 max-w-[62ch] text-[15px] ed-muted">{t('apply.lead')}</p>
        </Reveal>

        {result ? (
          <Reveal className="mt-10 border border-[#1E6B4F]/30 bg-[#E6F4ED] p-7 sm:p-9">
            <CheckCircle2 size={28} className="text-[#1E6B4F]" aria-hidden="true" />
            <h2 className="ed-display mt-4 text-[24px] text-[#162B32]">{t('apply.success')}</h2>
            <p className="ed-body mt-3 text-[14px] text-[#17212B]">
              {t('apply.reference')}: <strong className="font-bold">{result.reference}</strong> · {t('apply.statusPending')}
            </p>
            <p className="ed-body mt-3 text-[13px] text-[#36544A]">{t('apply.privacy')}</p>
            <Link
              to="/"
              className="ed-ui mt-6 inline-flex items-center gap-2 bg-[#162B32] px-5 py-3 text-[13px] font-bold text-[#F7F5F0]"
            >
              {t('apply.back')}
            </Link>
          </Reveal>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 space-y-8">
            {!canSubmit && (
              <div className="border border-[#B08A4A]/50 bg-[#FAF4E6] p-4 text-[13px] text-[#5A431E]">
                {t('apply.migrationNote')}
              </div>
            )}

            <Reveal className="border border-[#DED9CE] bg-[#FFFFFF] p-6 sm:p-8">
              <h2 className="ed-display text-[22px] text-[#162B32]">{t('apply.childSection')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="childFullName">{t('apply.childName')} *</label>
                  <input id="childFullName" required value={form.childFullName} onChange={set('childFullName')} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="childArabicName">{t('apply.childArabicName')}</label>
                  <input id="childArabicName" dir="rtl" value={form.childArabicName} onChange={set('childArabicName')} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="gender">{t('apply.gender')} *</label>
                  <select id="gender" required value={form.gender} onChange={set('gender')} className={field}>
                    <option value="">—</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="dateOfBirth">{t('apply.dateOfBirth')}</label>
                  <input id="dateOfBirth" type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="previousSchool">{t('apply.previousSchool')}</label>
                  <input id="previousSchool" value={form.previousSchool} onChange={set('previousSchool')} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="medicalInfo">{t('apply.medical')}</label>
                  <input id="medicalInfo" value={form.medicalInfo} onChange={set('medicalInfo')} className={field} />
                </div>
              </div>
            </Reveal>

            <Reveal className="border border-[#DED9CE] bg-[#FFFFFF] p-6 sm:p-8">
              <h2 className="ed-display text-[22px] text-[#162B32]">{t('apply.requestSection')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="requestedSectionId">{t('apply.section')}</label>
                  <select
                    id="requestedSectionId"
                    value={form.requestedSectionId}
                    onChange={(e) => setForm((p) => ({ ...p, requestedSectionId: e.target.value, requestedClassId: '' }))}
                    className={field}
                    disabled={!canSubmit}
                  >
                    <option value="">{t('apply.selectSection')}</option>
                    {structure.sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="requestedClassId">{t('apply.class')}</label>
                  <select
                    id="requestedClassId"
                    value={form.requestedClassId}
                    onChange={set('requestedClassId')}
                    className={field}
                    disabled={!canSubmit || !form.requestedSectionId}
                  >
                    <option value="">{t('apply.selectClass')}</option>
                    {availableClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </Reveal>

            <Reveal className="border border-[#DED9CE] bg-[#FFFFFF] p-6 sm:p-8">
              <h2 className="ed-display text-[22px] text-[#162B32]">{t('apply.guardianSection')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="guardianName">{t('apply.guardianName')} *</label>
                  <input id="guardianName" required value={form.guardianName} onChange={set('guardianName')} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="guardianPhone">{t('apply.guardianPhone')} *</label>
                  <input id="guardianPhone" type="tel" required value={form.guardianPhone} onChange={set('guardianPhone')} className={field} />
                </div>
                <div className="sm:col-span-2">
                  <label className={label} htmlFor="guardianEmail">{t('apply.guardianEmail')}</label>
                  <input id="guardianEmail" type="email" value={form.guardianEmail} onChange={set('guardianEmail')} className={field} />
                </div>
                <div className="sm:col-span-2">
                  <label className={label} htmlFor="residentialAddress">{t('apply.address')}</label>
                  <input id="residentialAddress" value={form.residentialAddress} onChange={set('residentialAddress')} className={field} />
                </div>
              </div>
            </Reveal>

            {error && (
              <p role="alert" className="border border-red-300 bg-red-50 p-4 text-[13px] text-red-800">{error}</p>
            )}

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="submit"
                disabled={busy || !canSubmit}
                className="ed-ui bg-[#0B6E99] px-6 py-3 text-[13px] font-bold text-[#F7F5F0] transition-colors hover:bg-[#162B32] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? t('apply.submitting') : t('apply.submit')}
              </button>
              <p className="ed-body flex items-start gap-2 text-[12px] ed-muted">
                <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#1E6B4F]" aria-hidden="true" />
                {t('apply.privacy')}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
