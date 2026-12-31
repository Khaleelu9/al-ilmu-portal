import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2, ClipboardList, Filter, RefreshCw, ShieldAlert,
} from 'lucide-react';
import { db, errorMessage } from '../../lib/supabase.js';

const STATUSES = ['pending', 'under_review', 'interview_scheduled', 'assessed', 'approved', 'declined'];
const FEE_LEVELS = [['nursery','Pre-Nursery / Nursery'],['primary','Primary'],['secondary','Secondary (JSS)'],['ummahat','Ummahat']];
const FEE_TRACKS = [
  ['integrated', 'Integrated (Conventional + Islamiyyah + Tahfeez)'],
  ['conventional', 'Conventional Section Only'],
  ['islamiyyah', 'Islamiyyah Section Only'],
  ['tahfeez_ummahat', 'Tahfeez and Ummahat Section Only'],
];
const STATUS_LABEL = {
  pending: 'Pending application',
  under_review: 'Under review',
  interview_scheduled: 'Interview / exam scheduled',
  assessed: 'Assessed — ready to confirm',
  approved: 'Approved — official record created',
  declined: 'Declined',
};

const dateLabel = (value) => value
  ? new Date(value + (value.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
  : '—';

/**
 * Admission lifecycle: pending → under review → interview/exam → assessed
 * → management confirms section/class → Approve creates ONE official student
 * record. Portal access stays locked until management verifies school-fee payment.
 */
export default function AdmissionsPage() {
  const [applications, setApplications] = useState([]);
  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reviewNotes, setReviewNotes] = useState('');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [assessmentNotes, setAssessmentNotes] = useState('');
  const [confirmedSectionId, setConfirmedSectionId] = useState('');
  const [confirmedClassId, setConfirmedClassId] = useState('');
  const [feeTrackCode, setFeeTrackCode] = useState('');
  const [feeLevelCode, setFeeLevelCode] = useState('');
  const [feeStudentType, setFeeStudentType] = useState('new_intake');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load(keepSelection = true) {
    setLoading(true);
    setError('');
    try {
      const [apps, sec, cls] = await Promise.all([
        db().from('admission_applications').select('*').order('created_at', { ascending: false }).limit(200),
        db().from('sections').select('id, name, sort_order').order('sort_order'),
        db().from('classes').select('id, section_id, name, category, is_active').order('sort_order'),
      ]);
      for (const r of [apps, sec, cls]) if (r.error) throw r.error;
      setApplications(apps.data || []);
      setSections(sec.data || []);
      setClasses(cls.data || []);
      if (!keepSelection) setSelectedId('');
      else setSelectedId((prev) => (apps.data || []).some((a) => a.id === prev) ? prev : (apps.data?.[0]?.id || ''));
    } catch (e) {
      setError(errorMessage(e, 'Could not load admission applications. Apply the lifecycle migration first.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const selected = applications.find((a) => a.id === selectedId);
  useEffect(() => {
    setReviewNotes(selected?.review_notes || '');
    setInterviewNotes(selected?.interview_notes || '');
    setAssessmentNotes(selected?.assessment_notes || '');
    setConfirmedSectionId(selected?.confirmed_section_id || selected?.requested_section_id || '');
    setConfirmedClassId(selected?.confirmed_class_id || selected?.requested_class_id || '');
    setFeeTrackCode(selected?.fee_track_code || '');
    setFeeLevelCode(selected?.fee_level_code || '');
    setFeeStudentType(selected?.fee_student_type || 'new_intake');
  }, [selected?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return [a.reference, a.child_full_name, a.guardian_name, a.guardian_phone, a.guardian_email]
        .some((v) => (v || '').toLowerCase().includes(q));
    });
  }, [applications, search, statusFilter]);

  const availableClasses = useMemo(
    () => classes.filter((c) => c.is_active !== false && (!confirmedSectionId || c.section_id === confirmedSectionId)),
    [classes, confirmedSectionId],
  );

  async function saveReview(patch, confirmationMessage) {
    if (!selected) return;
    if (confirmationMessage && !window.confirm(confirmationMessage)) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const { data, error: e } = await db().from('admission_applications')
        .update(patch).eq('id', selected.id).select('*').single();
      if (e) throw e;
      setApplications((prev) => prev.map((a) => a.id === data.id ? data : a));
      setNotice('Application updated.');
    } catch (e) {
      setError(errorMessage(e, 'Could not update this application.'));
    } finally {
      setSaving(false);
    }
  }

  async function approve() {
    if (!selected) return;
    if (selected.status !== 'assessed') {
      setError('Complete the assessment stage before approving an application.');
      return;
    }
    if (!feeLevelCode) {
      setError('Assign the fee level (Nursery, Primary, Secondary or Ummahat) before approval.');
      return;
    }
    if (!feeTrackCode) {
      setError('Assign the official fee programme/track before approval.');
      return;
    }
    if (!confirmedSectionId || !confirmedClassId) {
      setError('Confirm the educational section and class before approval.');
      return;
    }
    const ok = window.confirm(
      `Approve ${selected.child_full_name}? This creates one official student record with a database-generated internal ID. Portal access stays LOCKED until school-fee payment is verified. Continue?`,
    );
    if (!ok) return;

    setSaving(true);
    setError('');
    setNotice('');
    try {
      // Guard against a double-click or duplicate approval creating two records.
      const { data: fresh, error: readError } = await db().from('admission_applications')
        .select('status, student_id').eq('id', selected.id).single();
      if (readError) throw readError;
      if (fresh.status === 'approved' || fresh.student_id) {
        throw new Error('This application has already been approved.');
      }

      const { data: student, error: studentError } = await db().from('students').insert({
        full_name: selected.child_full_name,
        arabic_name: selected.child_arabic_name || null,
        gender: selected.gender,
        date_of_birth: selected.date_of_birth || null,
        residential_address: selected.residential_address || null,
        parent_guardian_name: selected.guardian_name,
        parent_phone: selected.guardian_phone,
        section_id: confirmedSectionId,
        class_id: confirmedClassId,
        fee_track_code: feeTrackCode,
        fee_level_code: feeLevelCode,
        fee_student_type: feeStudentType,
        previous_school: selected.previous_school || null,
        medical_info: selected.medical_info || null,
        status: 'Active',
        portal_access_active: false,
      }).select('id, student_code, full_name').single();
      if (studentError) throw studentError;

      const { data: updated, error: updateError } = await db().from('admission_applications')
        .update({
          status: 'approved',
          confirmed_section_id: confirmedSectionId,
          confirmed_class_id: confirmedClassId,
          fee_track_code: feeTrackCode,
          fee_level_code: feeLevelCode,
          fee_student_type: feeStudentType,
          assessment_notes: assessmentNotes || null,
          student_id: student.id,
          fees_verified: false,
        })
        .eq('id', selected.id)
        .is('student_id', null)
        .select('*')
        .maybeSingle();
      if (updateError || !updated) {
        throw new Error('The official student record was created, but linking the application failed. Check Students before approving again.');
      }
      setApplications((prev) => prev.map((a) => a.id === updated.id ? updated : a));
      setNotice(
        `${student.full_name} approved. Official internal ID: ${student.student_code}. Portal access remains locked until school-fee payment is verified.`,
      );
    } catch (e) {
      setError(errorMessage(e, 'Could not approve this application.'));
    } finally {
      setSaving(false);
    }
  }

  const nextStep = (status) => {
    if (status === 'pending') return 'under_review';
    if (status === 'under_review') return 'interview_scheduled';
    if (status === 'interview_scheduled') return 'assessed';
    return null;
  };

  const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-700">Admission review</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Applications</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Review each application, record interview and assessment notes, confirm the final section and class, then approve. Approval creates the official student record; portal access opens only after verified fee payment.
          </p>
        </div>
        <button type="button" onClick={() => load()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold hover:bg-slate-50">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</div>}

      <div className="grid gap-5 xl:grid-cols-[minmax(300px,.9fr)_minmax(0,1.3fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Filter size={16} className="text-emerald-700" />
            <h2 className="text-base font-extrabold">Application queue</h2>
            <span className="ml-auto text-xs font-bold text-slate-500">{filtered.length} shown</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, reference, guardian…" className={field} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={field}>
              <option value="all">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
          <div className="mt-4 max-h-[540px] divide-y divide-slate-100 overflow-y-auto">
            {filtered.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => { setSelectedId(a.id); setError(''); setNotice(''); }}
                className={`block w-full px-3 py-3 text-start transition ${a.id === selectedId ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900">{a.child_full_name}</span>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-slate-500">{a.reference}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Guardian: {a.guardian_name} · {dateLabel(a.created_at)}</p>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${a.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : a.status === 'declined' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-900'}`}>
                  {STATUS_LABEL[a.status] || a.status}
                </span>
              </button>
            ))}
            {!loading && !filtered.length && <p className="py-6 text-center text-sm text-slate-500">No applications match this filter.</p>}
            {loading && <p className="py-6 text-center text-sm text-slate-500">Loading applications…</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          {!selected ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
              <ClipboardList size={28} className="mb-3" />
              <p className="text-sm font-semibold">Select an application to review its details.</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="font-mono text-xs font-bold text-emerald-700">{selected.reference}</p>
                  <h2 className="mt-1 text-xl font-extrabold">{selected.child_full_name}</h2>
                  {selected.child_arabic_name && <p dir="rtl" className="mt-0.5 text-base text-slate-600">{selected.child_arabic_name}</p>}
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{STATUS_LABEL[selected.status] || selected.status}</span>
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <Detail label="Gender" value={selected.gender} />
                <Detail label="Date of birth" value={dateLabel(selected.date_of_birth)} />
                <Detail label="Guardian" value={selected.guardian_name} />
                <Detail label="Guardian phone" value={selected.guardian_phone} />
                <Detail label="Guardian email" value={selected.guardian_email || '—'} />
                <Detail label="Applied on" value={dateLabel(selected.created_at)} />
                <Detail label="Previous school" value={selected.previous_school || '—'} />
                <Detail label="Medical information" value={selected.medical_info || 'None supplied'} />
                <Detail label="Address" value={selected.residential_address || '—'} />
              </div>

              <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <label className="block text-sm font-bold">Confirmed section
                  <select value={confirmedSectionId} disabled={selected.status === 'approved'} onChange={(e) => setConfirmedSectionId(e.target.value)} className={field}>
                    <option value="">Select section</option>
                    {sections.filter((s) => s.is_active !== false).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-bold">Confirmed class (may differ from request)
                  <select value={confirmedClassId} disabled={selected.status === 'approved'} onChange={(e) => setConfirmedClassId(e.target.value)} className={field}>
                    <option value="">Select class</option>
                    {availableClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-bold sm:col-span-2">Official fee programme / track *
                  <select value={feeTrackCode} disabled={selected.status === 'approved'} onChange={(e) => setFeeTrackCode(e.target.value)} className={field}>
                    <option value="">Select the school's approved fee track</option>
                    {FEE_TRACKS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <span className="mt-1 block text-xs font-normal text-slate-500">This is assigned by management; it is separate from the student's educational section and class.</span>
                </label>
                <label className="block text-sm font-bold">Fee level *
                  <select value={feeLevelCode} disabled={selected.status === 'approved'} onChange={(e) => setFeeLevelCode(e.target.value)} className={field}>
                    <option value="">Select fee level</option>
                    {FEE_LEVELS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm sm:col-span-2">
                  <span className="font-bold">Intake category:</span> New intake (public admission application)
                </div>
                <label className="block text-sm font-bold sm:col-span-2">Review notes
                  <textarea rows={2} value={reviewNotes} disabled={selected.status === 'approved'} onChange={(e) => setReviewNotes(e.target.value)} className={field} />
                </label>
                <label className="block text-sm font-bold sm:col-span-2">Interview / exam notes
                  <textarea rows={2} value={interviewNotes} disabled={selected.status === 'approved'} onChange={(e) => setInterviewNotes(e.target.value)} className={field} />
                </label>
                <label className="block text-sm font-bold sm:col-span-2">Assessment notes
                  <textarea rows={2} value={assessmentNotes} disabled={selected.status === 'approved'} onChange={(e) => setAssessmentNotes(e.target.value)} className={field} />
                </label>
              </div>

              {selected.status === 'approved' ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <div className="flex items-center gap-2 font-bold"><CheckCircle2 size={17} /> Official student record created</div>
                  <p className="mt-1">Portal access: <strong>{selected.fees_verified ? 'fee verification recorded' : 'LOCKED until school-fee payment is verified'}</strong>. Issue an activation code from School Accounts after approval and verified payment.</p>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
                  {nextStep(selected.status) && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveReview({
                        status: nextStep(selected.status),
                        review_notes: reviewNotes || null,
                        interview_notes: interviewNotes || null,
                        assessment_notes: assessmentNotes || null,
                        confirmed_section_id: confirmedSectionId || null,
                        confirmed_class_id: confirmedClassId || null,
                        fee_track_code: feeTrackCode || null,
                        fee_level_code: feeLevelCode || null,
                        fee_student_type: feeStudentType,
                      })}
                      className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                    >
                      Advance to {STATUS_LABEL[nextStep(selected.status)]}
                    </button>
                  )}
                  {selected.status === 'assessed' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={approve}
                      className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                    >
                      Approve & create student record
                    </button>
                  )}
                  {selected.status !== 'declined' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveReview(
                        { status: 'declined', review_notes: reviewNotes || null },
                        `Decline ${selected.child_full_name}'s application? This does not delete any submitted information.`,
                      )}
                      className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-700 disabled:opacity-50"
                    >
                      Decline
                    </button>
                  )}
                </div>
              )}

              <p className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <ShieldAlert size={15} className="mt-0.5 shrink-0 text-amber-600" />
                No parent or student account is created from an application. Access is granted only after approval, verified payment and private activation.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words font-semibold text-slate-900">{value || '—'}</p>
    </div>
  );
}
