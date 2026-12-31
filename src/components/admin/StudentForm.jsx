import { useMemo, useRef, useState } from 'react';
import { RefreshCw, Save, Upload, UserPlus } from 'lucide-react';

import { isRtlClass } from '../../lib/sectionMeta.js';

export const EMPTY_STUDENT = {
  full_name: '',
  arabic_name: '',
  gender: 'Male',
  date_of_birth: '',
  residential_address: '',
  state_of_origin: '',
  parent_guardian_name: '',
  parent_phone: '',
  alternative_phone: '',
  emergency_contact: '',
  section_id: '',
  class_id: '',
  fee_track_code: '',
  fee_level_code: '',
  fee_student_type: 'returning',
  islamiyya_category: '',
  admission_date: new Date().toISOString().slice(0, 10),
  previous_school: '',
  medical_info: '',
  status: 'Active',
  admission_no: '',
  photo_path: '',
};

const STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
];

export const STUDENT_STATUSES = ['Active', 'Transferred', 'Withdrawn'];

const inputCls =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none transition focus:border-emerald disabled:opacity-60';

/**
 * The full 18-field student form, shared by registration and editing.
 *
 * `initial` = null → registration (admission number auto-generated on save)
 * `initial` = row  → edit
 *
 * `onSubmit(payload, photoFile)` receives only database columns; the caller
 * does the saving and reports errors back through `error`.
 */
export default function StudentForm({
  sections,
  classes,
  initial = null,
  submitting = false,
  error = '',
  submitLabel = 'Register student',
  onSubmit,
  onCancel,
}) {
  const editing = Boolean(initial);

  const [form, setForm] = useState(() => ({
    ...EMPTY_STUDENT,
    ...(initial || {}),
    fee_student_type: initial?.fee_student_type || 'returning',
    // the two UI-only fields are never sent to the database
    islamiyya_category: '',
  }));
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [localError, setLocalError] = useState('');
  const fileRef = useRef(null);

  // When editing, recover the Islamiyya category from the chosen class so the
  // category dropdown pre-selects correctly.
  const initialClass = classes.find((c) => c.id === initial?.class_id);
  const [category, setCategory] = useState(initialClass?.category || '');
  const formCategory = form.islamiyya_category || category;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const section = sections.find((s) => s.id === form.section_id);
  const isIslamiyya = section?.code === 'islamiyya';

  const categories = useMemo(() => {
    const seen = [];
    for (const c of classes) {
      if (c.section_id === form.section_id && c.category && !seen.includes(c.category)) {
        seen.push(c.category);
      }
    }
    return seen;
  }, [classes, form.section_id]);

  // Dynamic class dropdown: only the chosen section's classes, and for Islamiyya
  // only the chosen category's Arabic classes — the two categories never mix.
  const classOptions = useMemo(() => {
    let list = classes.filter((c) => c.section_id === form.section_id);
    if (isIslamiyya && formCategory) list = list.filter((c) => c.category === formCategory);
    return list;
  }, [classes, form.section_id, formCategory, isIslamiyya]);

  function onPickPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setLocalError('Photo must be 5 MB or smaller.');
      return;
    }
    setLocalError('');
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    if (!form.section_id || !form.class_id) {
      setLocalError('Choose an educational section and a class.');
      return;
    }
    if (!form.fee_track_code || !form.fee_level_code || !form.fee_student_type) {
      setLocalError('Choose the official fee programme, fee level and intake category assigned by the school.');
      return;
    }
    if (isIslamiyya && !formCategory) {
      setLocalError('اختر القسم الابتدائي أو القسم المتوسط أولاً — Choose an Islamiyya category first.');
      return;
    }

    const payload = {
      full_name: form.full_name.trim(),
      arabic_name: form.arabic_name.trim() || null,
      gender: form.gender,
      date_of_birth: form.date_of_birth || null,
      residential_address: form.residential_address.trim() || null,
      state_of_origin: form.state_of_origin || null,
      parent_guardian_name: form.parent_guardian_name.trim(),
      parent_phone: form.parent_phone.trim(),
      alternative_phone: form.alternative_phone.trim() || null,
      emergency_contact: form.emergency_contact.trim() || null,
      section_id: form.section_id,
      class_id: form.class_id,
      fee_track_code: form.fee_track_code,
      fee_level_code: form.fee_level_code,
      fee_student_type: form.fee_student_type,
      admission_date: form.admission_date,
      previous_school: form.previous_school.trim() || null,
      medical_info: form.medical_info.trim() || null,
      status: form.status,
    };

    onSubmit(payload, photoFile);
  }

  const shownError = localError || error;
  const chosenClass = classOptions.find((c) => c.id === form.class_id);
  const classIsRtl = chosenClass && isRtlClass(chosenClass.name);

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 sm:p-6">
      {shownError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200"
        >
          {shownError}
        </p>
      )}

      {/* ------------------------------------------- 1. photo + identity */}
      <SectionTitle n={1} title="Photograph & identity" />

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex shrink-0 flex-col items-center gap-2">
          <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-2">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-ink-2">
                <Upload size={26} aria-hidden="true" />
              </span>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onPickPhoto}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-xl border border-line bg-surface px-3.5 py-2 text-[13px] font-bold text-ink transition hover:bg-surface-2"
          >
            {photoFile || initial?.photo_path ? 'Change photo' : 'Upload photo'}
          </button>
          <p className="text-[11px] font-semibold text-ink-2">JPG/PNG/WEBP · max 5 MB</p>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
          {editing && (
            <Field label="Admission number" className="sm:col-span-2">
              <input value={form.admission_no || '—'} readOnly className={`${inputCls} font-mono opacity-80`} />
            </Field>
          )}

          <Field label="Full name *" className="sm:col-span-2">
            <input
              value={form.full_name}
              onChange={set('full_name')}
              required
              placeholder="e.g. Aminah Yusuf"
              className={inputCls}
            />
          </Field>

          <Field label="Arabic name (optional)" rtl>
            <input
              value={form.arabic_name || ''}
              onChange={set('arabic_name')}
              dir="rtl"
              lang="ar"
              placeholder="الاسم بالعربية"
              className={`${inputCls} arabic text-base`}
            />
          </Field>

          <Field label="Gender *">
            <select value={form.gender} onChange={set('gender')} className={inputCls}>
              <option>Male</option>
              <option>Female</option>
            </select>
          </Field>

          <Field label="Date of birth">
            <input type="date" value={form.date_of_birth || ''} onChange={set('date_of_birth')} className={inputCls} />
          </Field>

          <Field label="Status *">
            <select value={form.status} onChange={set('status')} className={inputCls}>
              {STUDENT_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      {/* -------------------------------------------- 2. address & contact */}
      <SectionTitle n={2} title="Address & contact" className="mt-7" />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Residential address" className="sm:col-span-2">
          <textarea
            value={form.residential_address || ''}
            onChange={set('residential_address')}
            rows={2}
            placeholder="House number, street, area, city"
            className={`${inputCls} resize-none`}
          />
        </Field>
        <Field label="State of origin">
          <select value={form.state_of_origin || ''} onChange={set('state_of_origin')} className={inputCls}>
            <option value="">Select state</option>
            {STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Previous school">
          <input
            value={form.previous_school || ''}
            onChange={set('previous_school')}
            placeholder="e.g. Command Children School"
            className={inputCls}
          />
        </Field>
      </div>

      {/* ----------------------------------------------------- 3. parent */}
      <SectionTitle n={3} title="Parent / guardian" className="mt-7" />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Parent / guardian name *">
          <input
            value={form.parent_guardian_name}
            onChange={set('parent_guardian_name')}
            required
            placeholder="e.g. Yusuf Ahmad"
            className={inputCls}
          />
        </Field>
        <Field label="Parent phone *">
          <input
            value={form.parent_phone}
            onChange={set('parent_phone')}
            required
            inputMode="tel"
            placeholder="e.g. 0803 000 0000"
            className={inputCls}
          />
        </Field>
        <Field label="Alternative phone">
          <input
            value={form.alternative_phone || ''}
            onChange={set('alternative_phone')}
            inputMode="tel"
            placeholder="Optional"
            className={inputCls}
          />
        </Field>
        <Field label="Emergency contact">
          <input
            value={form.emergency_contact || ''}
            onChange={set('emergency_contact')}
            placeholder="Name and phone of someone to call"
            className={inputCls}
          />
        </Field>
      </div>

      {/* ------------------------------------------- 4. section & class */}
      <SectionTitle n={4} title="Section & class" className="mt-7" />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Educational section *">
          <select
            value={form.section_id}
            onChange={(e) => {
              setCategory('');
              setForm((f) => ({ ...f, section_id: e.target.value, class_id: '' }));
            }}
            required
            className={inputCls}
          >
            <option value="">Select section</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>

        {isIslamiyya && (
          <Field label="Islamiyya category *" rtl>
            <select
              value={formCategory}
              onChange={(e) => {
                setCategory(e.target.value);
                setForm((f) => ({ ...f, class_id: '' }));
              }}
              required
              className={`${inputCls} arabic text-base`}
              dir="rtl"
            >
              <option value="">اختر القسم</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Class / level *" className={isIslamiyya ? '' : 'sm:col-span-2'}>
          <select
            value={form.class_id}
            onChange={set('class_id')}
            required
            disabled={!form.section_id || (isIslamiyya && !formCategory)}
            className={`${inputCls} ${classIsRtl ? 'arabic text-base' : ''}`}
            dir={classIsRtl ? 'rtl' : 'ltr'}
          >
            <option value="">
              {!form.section_id
                ? 'Select a section first'
                : isIslamiyya && !formCategory
                  ? 'Choose a category first'
                  : 'Select class'}
            </option>
            {classOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Official fee programme / track *" className="sm:col-span-3">
          <select value={form.fee_track_code || ''} onChange={set('fee_track_code')} required className={inputCls}>
            <option value="">Select management-approved fee track</option>
            <option value="integrated">Integrated (Conventional + Islamiyyah + Tahfeez)</option>
            <option value="conventional">Conventional Section Only</option>
            <option value="islamiyyah">Islamiyyah Section Only</option>
            <option value="tahfeez_ummahat">Tahfeez and Ummahat Section Only</option>
          </select>
          <p className="mt-1 text-xs font-semibold text-ink-2">This billing track is assigned by the school and is separate from the student's class.</p>
        </Field>
        <Field label="Fee level *">
          <select value={form.fee_level_code || ''} onChange={set('fee_level_code')} required className={inputCls}>
            <option value="">Select fee level</option>
            <option value="nursery">Pre-Nursery / Nursery</option>
            <option value="primary">Primary</option>
            <option value="secondary">Secondary (JSS)</option>
            <option value="ummahat">Ummahat</option>
          </select>
        </Field>
        <Field label="Intake category *">
          <select value={form.fee_student_type || 'returning'} onChange={set('fee_student_type')} required className={inputCls}>
            <option value="new_intake">New intake</option>
            <option value="returning">Returning student</option>
          </select>
        </Field>
        <Field label="Admission date *">
          <input
            type="date"
            value={form.admission_date}
            onChange={set('admission_date')}
            required
            className={inputCls}
          />
        </Field>
      </div>

      {/* ----------------------------------------------------- 5. medical */}
      <SectionTitle n={5} title="Medical information" className="mt-7" />
      <div className="mt-4">
        <Field label="Relevant medical information">
          <textarea
            value={form.medical_info || ''}
            onChange={set('medical_info')}
            rows={2}
            placeholder="Allergies, conditions, medication — write “None” if nothing to record"
            className={`${inputCls} resize-none`}
          />
        </Field>
      </div>

      {/* ------------------------------------------------------ actions */}
      <div className="mt-7 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-bold text-ink-2 transition hover:bg-surface-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald px-7 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-strong disabled:opacity-60"
        >
          {submitting ? (
            <>
              <RefreshCw size={16} className="animate-spin" aria-hidden="true" /> Saving…
            </>
          ) : editing ? (
            <>
              <Save size={16} strokeWidth={2.4} aria-hidden="true" /> Save changes
            </>
          ) : (
            <>
              <UserPlus size={16} strokeWidth={2.5} aria-hidden="true" /> {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children, className = '', rtl = false }) {
  return (
    <label className={`block ${className}`}>
      <span
        className={`mb-1.5 block text-[13px] font-bold text-ink ${rtl ? 'arabic' : ''}`}
        dir={rtl ? 'rtl' : undefined}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

function SectionTitle({ n, title, className = '' }) {
  return (
    <h2 className={`flex items-center gap-2.5 text-[15px] font-extrabold text-ink ${className}`}>
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-navy text-[12px] font-extrabold text-white">
        {n}
      </span>
      {title}
    </h2>
  );
}
