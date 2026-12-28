import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  ChevronUp,
  IdCard,
  Loader2,
  Pencil,
  Printer,
  UserX,
} from 'lucide-react';

import { useToast } from '../../components/common/Toast.jsx';
import StudentForm from '../../components/admin/StudentForm.jsx';
import { getStudent, studentPhotoUrl, updateStudent } from '../../services/students.js';
import { fetchClasses, fetchSections } from '../../services/structure.js';
import { isRtlClass } from '../../lib/sectionMeta.js';
import { schoolInfo } from '../../data/mockData.js';
import Logo from '../../components/common/Logo.jsx';

/**
 * Individual student profile: view, edit, transfer, promote, withdraw and the
 * three print documents (profile, admission letter, ID card).
 */
export default function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const editing = params.get('edit') === '1';

  const [student, setStudent] = useState(null);
  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [photoUrl, setPhotoUrl] = useState(null);
  const [printDoc, setPrintDoc] = useState(null); // 'profile' | 'letter' | 'id'
  const [dialog, setDialog] = useState(null); // 'transfer' | 'promote' | 'withdraw'
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, secs, cls] = await Promise.all([
        getStudent(id),
        fetchSections(),
        fetchClasses(),
      ]);
      if (!s) {
        setError('That student record does not exist.');
        setStudent(null);
      } else {
        setStudent(s);
        setPhotoUrl(await studentPhotoUrl(s.photo_path));
      }
      setSections(secs);
      setClasses(cls);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const section = sections.find((s) => s.id === student?.section_id);
  const cls = classes.find((c) => c.id === student?.class_id);

  async function saveEdit(payload, photoFile) {
    setBusy(true);
    try {
      const updated = await updateStudent(id, payload, photoFile);
      setStudent(updated);
      setPhotoUrl(await studentPhotoUrl(updated.photo_path));
      setParams({});
      toast.push('Student record updated.');
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setBusy(false);
    }
  }

  async function applyStatus(status, extra = {}) {
    setBusy(true);
    try {
      const updated = await updateStudent(id, { status, ...extra });
      setStudent(updated);
      toast.push(`Status set to ${status}.`);
      setDialog(null);
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="glass-panel flex items-center gap-3 rounded-2xl px-5 py-10 text-sm font-bold text-ink-2">
        <Loader2 size={18} className="animate-spin text-emerald" aria-hidden="true" />
        Loading student profile…
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="glass-panel rounded-2xl px-5 py-10 text-center">
        <p className="text-[15px] font-extrabold text-ink">{error || 'Student not found'}</p>
        <Link
          to="/dashboard/students"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} /> Back to directory
        </Link>
      </div>
    );
  }

  /* ------------------------------------------------------- print views */
  if (printDoc) {
    const Doc =
      printDoc === 'profile' ? ProfileDoc : printDoc === 'letter' ? LetterDoc : IdCardDoc;
    return (
      <div>
        <div className="no-print mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-extrabold text-white hover:bg-navy-dark"
          >
            <Printer size={16} strokeWidth={2.4} aria-hidden="true" /> Print now
          </button>
          <button
            type="button"
            onClick={() => setPrintDoc(null)}
            className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-bold text-ink hover:bg-surface-2"
          >
            Back to profile
          </button>
        </div>
        <div className="print-reset rounded-2xl bg-white p-6 text-slate-900 shadow-xl sm:p-10">
          <Doc student={student} section={section} cls={cls} photoUrl={photoUrl} />
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------ edit */
  if (editing) {
    return (
      <div className="flex flex-col gap-5">
        <div className="glass-panel flex flex-wrap items-end justify-between gap-3 rounded-2xl px-5 py-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
              Student management
            </p>
            <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
              Edit {student.full_name}
            </h1>
            <p className="mt-1 font-mono text-sm font-bold text-ink-2">{student.admission_no}</p>
          </div>
          <button
            type="button"
            onClick={() => setParams({})}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to profile
          </button>
        </div>

        <StudentForm
          sections={sections}
          classes={classes}
          initial={student}
          submitting={busy}
          onSubmit={saveEdit}
          onCancel={() => setParams({})}
        />
      </div>
    );
  }

  /* ------------------------------------------------------------ view */
  return (
    <div className="flex flex-col gap-5">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/students"
            aria-label="Back to directory"
            className="rounded-xl border border-line bg-surface p-2.5 text-ink hover:bg-surface-2"
          >
            <ArrowLeft size={17} />
          </Link>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
              Student profile
            </p>
            <h1 className="mt-0.5 font-display text-xl font-extrabold text-ink sm:text-2xl">
              {student.full_name}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionBtn onClick={() => setParams({ edit: '1' })} icon={Pencil}>
            Edit
          </ActionBtn>
          <ActionBtn onClick={() => setDialog('transfer')} icon={ArrowRightLeft}>
            Transfer
          </ActionBtn>
          <ActionBtn onClick={() => setDialog('promote')} icon={ChevronUp}>
            Promote
          </ActionBtn>
          {student.status === 'Active' ? (
            <ActionBtn onClick={() => setDialog('withdraw')} icon={UserX} danger>
              Withdraw
            </ActionBtn>
          ) : (
            <ActionBtn onClick={() => applyStatus('Active')} icon={CheckCircle2} disabled={busy}>
              Reinstate
            </ActionBtn>
          )}
        </div>
      </div>

      {/* ----------------------------------------------------- print bar */}
      <div className="glass-panel flex flex-wrap items-center gap-2 rounded-2xl px-5 py-3.5">
        <span className="mr-1 inline-flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide text-ink-2">
          <Printer size={15} aria-hidden="true" /> Print
        </span>
        <PrintBtn onClick={() => setPrintDoc('profile')}>Student profile</PrintBtn>
        <PrintBtn onClick={() => setPrintDoc('letter')}>Admission letter</PrintBtn>
        <PrintBtn onClick={() => setPrintDoc('id')}>ID card</PrintBtn>
      </div>

      {/* -------------------------------------------------------- body */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
        {/* photo card */}
        <aside className="glass-panel flex flex-col items-center rounded-2xl px-5 py-6 text-center">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={student.full_name}
              className="h-40 w-40 rounded-2xl object-cover ring-2 ring-line"
            />
          ) : (
            <span className="inline-flex h-40 w-40 items-center justify-center rounded-2xl bg-navy text-5xl font-extrabold text-white">
              {student.full_name.trim().charAt(0).toUpperCase()}
            </span>
          )}

          <p className="mt-4 font-mono text-sm font-extrabold text-ink">{student.admission_no}</p>
          <p className="mt-1 text-[15px] font-bold text-ink">{student.full_name}</p>
          {student.arabic_name && (
            <p className="arabic mt-0.5 text-lg text-ink-2" lang="ar" dir="rtl">
              {student.arabic_name}
            </p>
          )}

          <span
            className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-[12px] font-extrabold ring-1 ring-inset ${
              student.status === 'Active'
                ? 'bg-emerald-tint text-emerald-strong ring-emerald/40'
                : student.status === 'Transferred'
                  ? 'bg-gold-tint text-gold-strong ring-gold/40'
                  : 'bg-rose-50 text-rose-700 ring-rose-300'
            }`}
          >
            {student.status}
          </span>

          <dl className="mt-5 w-full space-y-2.5 text-left">
            <MiniRow label="Section" value={section?.name} />
            <MiniRow
              label="Class"
              value={cls?.name}
              rtl={cls && isRtlClass(cls.name)}
            />
            <MiniRow label="Gender" value={student.gender} />
            <MiniRow label="Admitted" value={student.admission_date} />
          </dl>
        </aside>

        {/* details */}
        <section className="glass-panel rounded-2xl px-5 py-6">
          <h2 className="text-[15px] font-extrabold text-ink">Personal details</h2>
          <dl className="mt-3 grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
            <Row label="Full name" value={student.full_name} />
            <Row label="Arabic name" value={student.arabic_name} rtl />
            <Row label="Gender" value={student.gender} />
            <Row label="Date of birth" value={student.date_of_birth} />
            <Row label="State of origin" value={student.state_of_origin} />
            <Row label="Admission date" value={student.admission_date} />
            <Row label="Residential address" value={student.residential_address} wide />
            <Row label="Previous school" value={student.previous_school} wide />
          </dl>

          <h2 className="mt-7 border-t border-line pt-5 text-[15px] font-extrabold text-ink">
            Parent / guardian
          </h2>
          <dl className="mt-3 grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
            <Row label="Parent / guardian" value={student.parent_guardian_name} />
            <Row label="Parent phone" value={student.parent_phone} />
            <Row label="Alternative phone" value={student.alternative_phone} />
            <Row label="Emergency contact" value={student.emergency_contact} />
          </dl>

          <h2 className="mt-7 border-t border-line pt-5 text-[15px] font-extrabold text-ink">
            Medical information
          </h2>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-ink">
            {student.medical_info || 'None recorded.'}
          </p>
        </section>
      </div>

      {/* ------------------------------------------------------- dialogs */}
      {dialog === 'transfer' && (
        <ClassPicker
          title="Transfer student"
          hint="Move the student to a different section or class."
          sections={sections}
          classes={classes}
          currentSectionId={student.section_id}
          currentClassId={student.class_id}
          busy={busy}
          confirmLabel="Transfer"
          onCancel={() => setDialog(null)}
          onConfirm={async ({ section_id, class_id }) => {
            setBusy(true);
            try {
              const updated = await updateStudent(id, { section_id, class_id });
              setStudent(updated);
              toast.push('Student transferred.');
              setDialog(null);
            } catch (err) {
              toast.push(err.message, { tone: 'info' });
            } finally {
              setBusy(false);
            }
          }}
        />
      )}

      {dialog === 'promote' && (
        <PromotePicker
          title="Promote student"
          sections={sections}
          classes={classes}
          currentSectionId={student.section_id}
          currentClassId={student.class_id}
          busy={busy}
          onCancel={() => setDialog(null)}
          onConfirm={async ({ section_id, class_id }) => {
            setBusy(true);
            try {
              const updated = await updateStudent(id, { section_id, class_id });
              setStudent(updated);
              toast.push('Student promoted.');
              setDialog(null);
            } catch (err) {
              toast.push(err.message, { tone: 'info' });
            } finally {
              setBusy(false);
            }
          }}
        />
      )}

      {dialog === 'withdraw' && (
        <ConfirmDialog
          title="Withdraw student"
          body={`Mark ${student.full_name} as Withdrawn? The record stays in the directory and can be reinstated at any time.`}
          confirmLabel="Withdraw"
          danger
          busy={busy}
          onCancel={() => setDialog(null)}
          onConfirm={() => applyStatus('Withdrawn')}
        />
      )}
    </div>
  );
}

/* ==========================================================================
 * dialogs
 * ======================================================================== */

function ClassPicker({
  title,
  hint,
  sections,
  classes,
  currentSectionId,
  currentClassId,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}) {
  const [sectionId, setSectionId] = useState(currentSectionId || '');
  const [classId, setClassId] = useState(currentClassId || '');

  const section = sections.find((s) => s.id === sectionId);
  const isIslamiyya = section?.code === 'islamiyya';

  const categories = useMemo(() => {
    const seen = [];
    for (const c of classes) {
      if (c.section_id === sectionId && c.category && !seen.includes(c.category)) {
        seen.push(c.category);
      }
    }
    return seen;
  }, [classes, sectionId]);

  const [category, setCategory] = useState('');

  const options = useMemo(() => {
    let list = classes.filter((c) => c.section_id === sectionId);
    if (isIslamiyya && category) list = list.filter((c) => c.category === category);
    return list;
  }, [classes, sectionId, category, isIslamiyya]);

  const valid = sectionId && classId && (!isIslamiyya || category);

  return (
    <Modal title={title} onCancel={onCancel}>
      <p className="text-sm font-semibold text-ink-2">{hint}</p>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-[13px] font-bold text-ink">Section</span>
        <select
          value={sectionId}
          onChange={(e) => {
            setSectionId(e.target.value);
            setClassId('');
            setCategory('');
          }}
          className={selectCls}
        >
          <option value="">Select section</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      {isIslamiyya && (
        <label className="mt-3 block">
          <span className="mb-1.5 block text-[13px] font-bold text-ink">
            Islamiyya category (never mixed)
          </span>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setClassId('');
            }}
            className={`${selectCls} arabic text-base`}
            dir="rtl"
          >
            <option value="">اختر القسم</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="mt-3 block">
        <span className="mb-1.5 block text-[13px] font-bold text-ink">Class</span>
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          disabled={!sectionId || (isIslamiyya && !category)}
          className={selectCls}
        >
          <option value="">{!sectionId ? 'Select a section first' : 'Select class'}</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink-2 hover:bg-surface-2"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!valid || busy}
          onClick={() => onConfirm({ section_id: sectionId, class_id: classId })}
          className="flex-1 rounded-xl bg-navy px-4 py-2.5 text-sm font-extrabold text-white hover:bg-navy-dark disabled:opacity-50"
        >
          {busy ? 'Saving…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

/** Promote: offers the next classes in the same section, in order. */
function PromotePicker({
  title,
  sections,
  classes,
  currentSectionId,
  currentClassId,
  busy,
  onCancel,
  onConfirm,
}) {
  const section = sections.find((s) => s.id === currentSectionId);
  const siblings = classes
    .filter((c) => c.section_id === currentSectionId)
    .sort((a, b) => a.sort_order - b.sort_order);

  const currentIndex = siblings.findIndex((c) => c.id === currentClassId);
  const targets = currentIndex >= 0 ? siblings.slice(currentIndex + 1) : siblings;

  const [classId, setClassId] = useState(targets[0]?.id || '');

  return (
    <Modal title={title} onCancel={onCancel}>
      <p className="text-sm font-semibold text-ink-2">
        {section?.name} — choose the class to move to. Students are never promoted into
        another section automatically.
      </p>

      {targets.length === 0 ? (
        <p className="mt-4 rounded-xl bg-gold-tint px-4 py-3 text-sm font-semibold text-gold-strong ring-1 ring-gold/40">
          This student is already in the last class of {section?.name}. Transfer them to the
          next section instead.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {targets.map((c) => {
            const rtl = isRtlClass(c.name);
            const on = c.id === classId;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setClassId(c.id)}
                  aria-pressed={on}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                    on
                      ? 'border-emerald bg-emerald-tint'
                      : 'border-line bg-surface hover:bg-surface-2'
                  }`}
                >
                  <span
                    className={`block text-[15px] font-bold text-ink ${rtl ? 'arabic' : ''}`}
                    lang={rtl ? 'ar' : undefined}
                    dir={rtl ? 'rtl' : undefined}
                  >
                    {c.name}
                  </span>
                  {c.category && (
                    <span
                      className={`mt-0.5 block text-xs font-semibold text-ink-2 ${
                        isRtlClass(c.category) ? 'arabic' : ''
                      }`}
                      dir={isRtlClass(c.category) ? 'rtl' : undefined}
                    >
                      {c.category}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink-2 hover:bg-surface-2"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!classId || busy}
          onClick={() => onConfirm({ section_id: currentSectionId, class_id: classId })}
          className="flex-1 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong disabled:opacity-50"
        >
          {busy ? 'Saving…' : 'Promote'}
        </button>
      </div>
    </Modal>
  );
}

function ConfirmDialog({ title, body, confirmLabel, danger, busy, onCancel, onConfirm }) {
  return (
    <Modal title={title} onCancel={onCancel}>
      <p className="text-sm leading-relaxed font-semibold text-ink-2">{body}</p>
      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink-2 hover:bg-surface-2"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-50 ${
            danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-navy hover:bg-navy-dark'
          }`}
        >
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

function Modal({ title, children, onCancel }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-dark/60 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="glass-panel w-full max-w-md rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-lg font-extrabold text-ink">{title}</h3>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
}

const selectCls =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none transition focus:border-emerald disabled:opacity-60';

/* ==========================================================================
 * print documents
 * ======================================================================== */

function PrintHeader({ subtitle }) {
  return (
    <header className="flex items-start gap-4 border-b-2 border-slate-800 pb-4">
      <Logo size={64} variant="dark" />
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-lg font-extrabold uppercase leading-tight text-slate-900">
          {schoolInfo.name}
        </h1>
        <p className="arabic text-base text-slate-800" lang="ar" dir="rtl">
          {schoolInfo.nameArabic}
        </p>
        <p className="mt-1 text-[11px] font-semibold italic text-slate-700">
          {schoolInfo.motto.en}
        </p>
        <p className="text-[11px] font-semibold text-slate-700">
          {schoolInfo.address.full} · {schoolInfo.phone}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-700">
          {subtitle}
        </p>
        <p className="text-[11px] font-semibold text-slate-600">
          {new Date().toLocaleDateString('en-GB')}
        </p>
      </div>
    </header>
  );
}

function FieldRow({ label, value, rtl }) {
  return (
    <div className="break-inside-avoid">
      <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className={`text-[13px] font-bold text-slate-900 ${rtl ? 'arabic' : ''}`}
        dir={rtl ? 'rtl' : undefined}
      >
        {value || '—'}
      </p>
    </div>
  );
}

function ProfileDoc({ student, section, cls, photoUrl }) {
  return (
    <article className="text-slate-900">
      <PrintHeader subtitle="Student Profile" />

      <div className="mt-5 flex gap-5">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            className="h-28 w-24 shrink-0 border border-slate-400 object-cover"
          />
        ) : (
          <span className="inline-flex h-28 w-24 shrink-0 items-center justify-center border border-slate-400 bg-slate-100 text-3xl font-extrabold text-slate-700">
            {student.full_name.trim().charAt(0)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
            Admission number
          </p>
          <p className="font-mono text-base font-extrabold text-slate-900">
            {student.admission_no}
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">{student.full_name}</h2>
          {student.arabic_name && (
            <p className="arabic text-lg text-slate-800" lang="ar" dir="rtl">
              {student.arabic_name}
            </p>
          )}
          <p className="mt-1 text-[13px] font-bold text-slate-700">
            {section?.name} {cls ? `· ${cls.name}` : ''} · {student.status}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3.5 border-t border-slate-300 pt-4 sm:grid-cols-3">
        <FieldRow label="Gender" value={student.gender} />
        <FieldRow label="Date of birth" value={student.date_of_birth} />
        <FieldRow label="State of origin" value={student.state_of_origin} />
        <FieldRow label="Admission date" value={student.admission_date} />
        <FieldRow label="Section" value={section?.name} />
        <FieldRow
          label="Class"
          value={cls?.name}
          rtl={cls && isRtlClass(cls.name)}
        />
        <FieldRow label="Parent / guardian" value={student.parent_guardian_name} />
        <FieldRow label="Parent phone" value={student.parent_phone} />
        <FieldRow label="Alternative phone" value={student.alternative_phone} />
        <FieldRow label="Emergency contact" value={student.emergency_contact} />
        <FieldRow label="Previous school" value={student.previous_school} />
        <FieldRow label="Status" value={student.status} />
        <div className="col-span-2 sm:col-span-3">
          <FieldRow label="Residential address" value={student.residential_address} />
        </div>
        <div className="col-span-2 sm:col-span-3">
          <FieldRow label="Medical information" value={student.medical_info} />
        </div>
      </div>

      <footer className="mt-10 flex justify-between border-t border-slate-300 pt-4 text-[11px] font-semibold text-slate-600">
        <span>Generated on {new Date().toLocaleString('en-GB')}</span>
        <span>Administrator signature &amp; stamp</span>
      </footer>
    </article>
  );
}

function LetterDoc({ student, section, cls }) {
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <article className="text-slate-900">
      <PrintHeader subtitle="Admission Letter" />

      <div className="mt-6 text-[13.5px] leading-relaxed">
        <p className="font-semibold text-slate-700">Date: {date}</p>

        <p className="mt-5 font-bold">
          To: {student.parent_guardian_name}
          <br />
          <span className="font-semibold">
            Parent / Guardian of {student.full_name} ({student.admission_no})
          </span>
        </p>

        <h2 className="mt-5 text-center font-display text-base font-extrabold uppercase tracking-wide">
          Letter of Admission
        </h2>

        <p className="mt-4">
          Dear Parent / Guardian,
        </p>

        <p className="mt-3">
          We are pleased to inform you that <strong>{student.full_name}</strong>
          {student.arabic_name && (
            <>
              {' '}
              (<span className="arabic" lang="ar" dir="rtl">
                {student.arabic_name}
              </span>)
            </>
          )}{' '}
          has been admitted into <strong>{section?.name}</strong>
          {cls && (
            <>
              , class <strong>{cls.name}</strong>
            </>
          )}{' '}
          of <strong>{schoolInfo.name}</strong> for the current academic session, with effect
          from <strong>{student.admission_date}</strong>.
        </p>

        <p className="mt-3">
          The admission number assigned to the student is{' '}
          <strong className="font-mono">{student.admission_no}</strong>. Please ensure that all
          school requirements are completed promptly and that the student reports in the proper
          uniform on the reopening date.
        </p>

        <p className="mt-3">
          Should you need any clarification, please do not hesitate to contact the school
          administration on <strong>{schoolInfo.phone}</strong>.
        </p>

        <p className="mt-6">Yours faithfully,</p>

        <div className="mt-10 w-56 border-t border-slate-500 pt-1.5">
          <p className="text-[13px] font-bold">Central Administrator</p>
          <p className="text-[11px] font-semibold text-slate-600">
            {schoolInfo.badgeName}
          </p>
        </div>
      </div>

      <footer className="mt-10 border-t border-slate-300 pt-3 text-[11px] font-semibold text-slate-600">
        {schoolInfo.address.full} · {schoolInfo.phone}
      </footer>
    </article>
  );
}

function IdCardDoc({ student, section, cls, photoUrl }) {
  return (
    <article className="flex justify-center text-slate-900">
      <div className="w-full max-w-[340px] rounded-xl border-2 border-slate-800 bg-white p-4">
        <div className="flex items-center gap-3 border-b border-slate-300 pb-3">
          <Logo size={44} variant="dark" />
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-extrabold uppercase leading-tight text-slate-900">
              {schoolInfo.badgeName}
            </p>
            <p className="arabic text-[12px] text-slate-800" lang="ar" dir="rtl">
              {schoolInfo.nameArabic}
            </p>
          </div>
        </div>

        <div className="mt-3 flex gap-3">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt=""
              className="h-24 w-20 shrink-0 border border-slate-400 object-cover"
            />
          ) : (
            <span className="inline-flex h-24 w-20 shrink-0 items-center justify-center border border-slate-400 bg-slate-100 text-2xl font-extrabold text-slate-700">
              {student.full_name.trim().charAt(0)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
              Student ID Card
            </p>
            <p className="truncate text-[15px] font-extrabold text-slate-900">
              {student.full_name}
            </p>
            {student.arabic_name && (
              <p className="arabic truncate text-[13px] text-slate-800" lang="ar" dir="rtl">
                {student.arabic_name}
              </p>
            )}
            <p className="mt-1 font-mono text-[12px] font-extrabold text-slate-900">
              {student.admission_no}
            </p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-slate-300 pt-3 text-[11.5px]">
          <div>
            <dt className="font-extrabold uppercase text-slate-500">Section</dt>
            <dd className="font-bold text-slate-900">{section?.name}</dd>
          </div>
          <div>
            <dt className="font-extrabold uppercase text-slate-500">Class</dt>
            <dd
              className={`font-bold text-slate-900 ${cls && isRtlClass(cls.name) ? 'arabic' : ''}`}
              dir={cls && isRtlClass(cls.name) ? 'rtl' : undefined}
            >
              {cls?.name}
            </dd>
          </div>
          <div>
            <dt className="font-extrabold uppercase text-slate-500">Gender</dt>
            <dd className="font-bold text-slate-900">{student.gender}</dd>
          </div>
          <div>
            <dt className="font-extrabold uppercase text-slate-500">Status</dt>
            <dd className="font-bold text-slate-900">{student.status}</dd>
          </div>
          <div className="col-span-2">
            <dt className="font-extrabold uppercase text-slate-500">Parent phone</dt>
            <dd className="font-bold text-slate-900">{student.parent_phone}</dd>
          </div>
        </dl>

        <p className="mt-3 border-t border-slate-300 pt-2 text-center text-[10px] font-semibold text-slate-600">
          If found, please return to {schoolInfo.address.full} · {schoolInfo.phone}
        </p>
      </div>
    </article>
  );
}

/* ==========================================================================
 * small shared bits
 * ======================================================================== */

function ActionBtn({ onClick, icon: Icon, children, danger = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-[13px] font-bold transition disabled:opacity-50 ${
        danger
          ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
          : 'border-line bg-surface text-ink hover:bg-surface-2'
      }`}
    >
      <Icon size={15} strokeWidth={2.4} aria-hidden="true" />
      {children}
    </button>
  );
}

function PrintBtn({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-[13px] font-bold text-ink transition hover:bg-surface-2"
    >
      <IdCard size={14} strokeWidth={2.4} aria-hidden="true" />
      {children}
    </button>
  );
}

function Row({ label, value, rtl = false, wide = false }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="text-[11px] font-extrabold uppercase tracking-wide text-ink-2">{label}</dt>
      <dd
        className={`mt-0.5 text-sm font-semibold text-ink ${rtl ? 'arabic text-base' : ''}`}
        dir={rtl ? 'rtl' : undefined}
      >
        {value || '—'}
      </dd>
    </div>
  );
}

function MiniRow({ label, value, rtl = false }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
      <dt className="text-[11px] font-extrabold uppercase tracking-wide text-ink-2">{label}</dt>
      <dd
        className={`text-right text-[13px] font-bold text-ink ${rtl ? 'arabic' : ''}`}
        dir={rtl ? 'rtl' : undefined}
      >
        {value || '—'}
      </dd>
    </div>
  );
}
