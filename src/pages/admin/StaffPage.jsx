import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';

import { useToast } from '../../components/common/Toast.jsx';
import {
  createStaff,
  fetchStaffClassIds,
  listStaff,
  nextStaffId,
  setStaffClassIds,
  staffPhotoUrl,
  updateStaff,
} from '../../services/staff.js';
import { fetchClasses, fetchSections, fetchSubjects } from '../../services/structure.js';

const EMPTY_FORM = {
  full_name: '',
  gender: 'Male',
  phone: '',
  email: '',
  residential_address: '',
  qualification: '',
  designation: 'Teaching',
  employment_date: new Date().toISOString().slice(0, 10),
  assigned_section_id: '',
  employment_status: 'Active',
};

const EMPLOYMENT_STATUSES = ['Active', 'On Leave', 'Resigned', 'Terminated'];
const PAGE_SIZE = 12;

const inputCls =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none transition focus:border-emerald disabled:opacity-60';

/**
 * Staff & teacher management: registration / edit form with class + subject
 * assignment, and a searchable directory.
 */
export default function StaffPage({ mode = 'directory' }) {
  const toast = useToast();

  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [structureError, setStructureError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [s, c, sub] = await Promise.all([fetchSections(), fetchClasses(), fetchSubjects()]);
        if (!alive) return;
        setSections(s);
        setClasses(c);
        setSubjects(sub);
      } catch (err) {
        if (alive) setStructureError(err.message);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const [editing, setEditing] = useState(null); // staff row when editing

  if (mode === 'register' || editing) {
    return (
      <StaffForm
        sections={sections}
        classes={classes}
        subjects={subjects}
        structureError={structureError}
        editing={editing}
        onDone={() => {
          setEditing(null);
        }}
        toast={toast}
        key={editing?.id || 'new'}
      />
    );
  }

  return (
    <StaffDirectory
      sections={sections}
      classes={classes}
      structureError={structureError}
      onEdit={setEditing}
      toast={toast}
    />
  );
}

/* ==========================================================================
 * DIRECTORY
 * ======================================================================== */

function StaffDirectory({ sections, classes, structureError, onEdit, toast }) {
  const [search, setSearch] = useState('');
  const [designation, setDesignation] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [photoUrls, setPhotoUrls] = useState({});
  const [viewing, setViewing] = useState(null);

  const sectionById = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, s])), [sections]);

  useEffect(() => {
    setPage(1);
  }, [search, designation, status]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { rows: data, total: count } = await listStaff({
        search,
        designation: designation || null,
        status: status || null,
        page,
        pageSize: PAGE_SIZE,
      });
      setRows(data);
      setTotal(count);
    } catch (err) {
      setError(err.message);
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [search, designation, status, page]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 300 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  useEffect(() => {
    let alive = true;
    (async () => {
      for (const r of rows) {
        if (!r.photo_path) continue;
        const url = await staffPhotoUrl(r.photo_path);
        if (alive && url) setPhotoUrls((m) => ({ ...m, [r.id]: url }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtersActive = Boolean(search || designation || status);

  return (
    <div className="flex flex-col gap-5">
      <div className="glass-panel flex flex-wrap items-end justify-between gap-3 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
            Human resources
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Staff Directory
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            {total} {total === 1 ? 'record' : 'records'} · teaching and non-teaching staff
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-surface-2"
          >
            Print
          </button>
          <button
            type="button"
            onClick={() => onEdit('__new__')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-strong"
          >
            <UserPlus size={16} strokeWidth={2.5} aria-hidden="true" /> Add staff
          </button>
        </div>
      </div>

      {structureError && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {structureError}
        </p>
      )}

      <div className="glass-panel rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
          <label className="min-w-[240px] flex-1">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Search</span>
            <span className="relative block">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-2"
                aria-hidden="true"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, staff ID, phone, qualification…"
                className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Designation</span>
            <select
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald lg:w-48"
            >
              <option value="">All</option>
              <option>Teaching</option>
              <option>Non-Teaching</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald lg:w-44"
            >
              <option value="">All</option>
              {EMPLOYMENT_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>

          {filtersActive && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDesignation('');
                setStatus('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-bold text-ink-2 transition hover:bg-surface-2"
            >
              <X size={15} aria-hidden="true" /> Clear
            </button>
          )}
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-2xl">
        {error && (
          <p className="border-b border-line bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700">
            {error}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="data-table w-full min-w-[880px] text-left">
            <thead>
              <tr>
                <Th>Photo</Th>
                <Th>Staff ID</Th>
                <Th>Name</Th>
                <Th>Gender</Th>
                <Th>Phone</Th>
                <Th>Qualification</Th>
                <Th>Designation</Th>
                <Th>Section</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-center text-sm font-bold text-ink-2">
                    <RefreshCw size={16} className="mr-2 inline animate-spin text-emerald" aria-hidden="true" />
                    Loading staff…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-12 text-center">
                    <p className="text-[15px] font-extrabold text-ink">No staff records yet</p>
                    <p className="mt-1 text-sm font-semibold text-ink-2">
                      Add the first teaching or non-teaching staff member.
                    </p>
                    <button
                      type="button"
                      onClick={() => onEdit('__new__')}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong"
                    >
                      <Plus size={16} aria-hidden="true" /> Add staff
                    </button>
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2.5">
                      <StaffPhoto src={photoUrls[r.id]} alt={r.full_name} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[13px] font-bold text-ink">
                      {r.staff_id}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-ink">{r.full_name}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                      {r.gender}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                      {r.phone || '—'}
                    </td>
                    <td className="max-w-[170px] truncate px-3 py-2.5 text-sm font-semibold text-ink">
                      {r.qualification || '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ring-inset ${
                          r.designation === 'Teaching'
                            ? 'bg-emerald-tint text-emerald-strong ring-emerald/40'
                            : 'bg-gold-tint text-gold-strong ring-gold/40'
                        }`}
                      >
                        {r.designation}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                      {sectionById[r.assigned_section_id]?.name || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                      {r.employment_status}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(r)}
                          aria-label={`View ${r.full_name}`}
                          title="View profile"
                          className="rounded-lg p-2 text-navy hover:bg-surface-2"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(r)}
                          aria-label={`Edit ${r.full_name}`}
                          title="Edit"
                          className="rounded-lg p-2 text-ink-2 hover:bg-surface-2"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <p className="text-[13px] font-semibold text-ink-2">
            Showing{' '}
            <strong className="text-ink">
              {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)}
            </strong>{' '}
            of <strong className="text-ink">{total}</strong>
          </p>
          <div className="flex items-center gap-1.5">
            <PageBtn
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              label="Previous page"
            >
              <ChevronLeft size={16} />
            </PageBtn>
            <span className="px-2 text-[13px] font-bold text-ink">
              Page {page} of {totalPages}
            </span>
            <PageBtn
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              label="Next page"
            >
              <ChevronRight size={16} />
            </PageBtn>
          </div>
        </div>
      </div>

      {viewing && (
        <StaffQuickView
          staff={viewing}
          photoUrl={photoUrls[viewing.id]}
          sectionName={sectionById[viewing.assigned_section_id]?.name}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}

/* ==========================================================================
 * FORM (add / edit) with class + subject assignment
 * ======================================================================== */

function StaffForm({ sections, classes, subjects, structureError, editing, onDone, toast }) {
  const isNew = !editing || editing === '__new__';
  const source = isNew ? null : editing;

  const [form, setForm] = useState({
    ...EMPTY_FORM,
    ...(source || {}),
    assigned_section_id: source?.assigned_section_id || '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [classIds, setClassIds] = useState([]);
  const [assignedSubjects, setAssignedSubjects] = useState(source?.assigned_subjects || []);
  const [staffId, setStaffId] = useState(source?.staff_id || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  // Pre-fill class assignments when editing.
  useEffect(() => {
    if (!isNew && source?.id) {
      fetchStaffClassIds(source.id)
        .then(setClassIds)
        .catch(() => {});
    }
  }, [isNew, source]);

  // Next staff ID for new records.
  useEffect(() => {
    if (isNew) {
      nextStaffId()
        .then(setStaffId)
        .catch(() => setStaffId('AIW-STF/0001'));
    }
  }, [isNew]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const sectionClasses = useMemo(
    () => classes.filter((c) => !form.assigned_section_id || c.section_id === form.assigned_section_id),
    [classes, form.assigned_section_id],
  );

  function toggleClass(id) {
    setClassIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  function toggleSubject(name) {
    setAssignedSubjects((list) =>
      list.includes(name) ? list.filter((x) => x !== name) : [...list, name],
    );
  }

  function onPickPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be 5 MB or smaller.');
      return;
    }
    setError('');
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = {
        staff_id: staffId,
        full_name: form.full_name.trim(),
        gender: form.gender,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        residential_address: form.residential_address.trim() || null,
        qualification: form.qualification.trim() || null,
        designation: form.designation,
        employment_date: form.employment_date,
        assigned_section_id: form.assigned_section_id || null,
        assigned_subjects: assignedSubjects,
        employment_status: form.employment_status,
      };

      if (isNew) {
        const saved = await createStaff(payload, photoFile, classIds);
        toast.push(`Added ${saved.full_name} (${saved.staff_id})`);
      } else {
        await updateStaff(source.id, payload, photoFile, classIds);
        toast.push('Staff record updated.');
      }
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="glass-panel flex flex-wrap items-end justify-between gap-3 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
            Human resources
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            {isNew ? 'Add Staff Member' : `Edit ${source.full_name}`}
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            Staff ID {isNew ? 'is generated automatically' : staffId}
          </p>
        </div>
        <button
          type="button"
          onClick={onDone}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-surface-2"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to directory
        </button>
      </div>

      {(error || structureError) && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error || structureError}
        </p>
      )}

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 sm:p-6">
        {/* photo + identity */}
        <h2 className="flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-navy text-[12px] font-extrabold text-white">
            1
          </span>
          Photograph &amp; identity
        </h2>

        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-2">
              {photoPreview ? (
                <img src={photoPreview} alt="Staff preview" className="h-full w-full object-cover" />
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
              {photoFile || source?.photo_path ? 'Change photo' : 'Upload photo'}
            </button>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Staff ID" className="sm:col-span-2">
              <input value={staffId} readOnly className={`${inputCls} font-mono opacity-80`} />
            </Field>

            <Field label="Full name *" className="sm:col-span-2">
              <input value={form.full_name} onChange={set('full_name')} required placeholder="e.g. Fatima Bello" className={inputCls} />
            </Field>

            <Field label="Gender *">
              <select value={form.gender} onChange={set('gender')} className={inputCls}>
                <option>Male</option>
                <option>Female</option>
              </select>
            </Field>

            <Field label="Designation *">
              <select value={form.designation} onChange={set('designation')} className={inputCls}>
                <option>Teaching</option>
                <option>Non-Teaching</option>
              </select>
            </Field>

            <Field label="Employment status *">
              <select value={form.employment_status} onChange={set('employment_status')} className={inputCls}>
                {EMPLOYMENT_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>

            <Field label="Employment date *">
              <input type="date" value={form.employment_date} onChange={set('employment_date')} required className={inputCls} />
            </Field>
          </div>
        </div>

        {/* contact */}
        <h2 className="mt-7 flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-navy text-[12px] font-extrabold text-white">
            2
          </span>
          Contact &amp; qualification
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Phone">
            <input value={form.phone} onChange={set('phone')} inputMode="tel" placeholder="0803 000 0000" className={inputCls} />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" className={inputCls} />
          </Field>
          <Field label="Residential address" className="sm:col-span-2">
            <textarea value={form.residential_address} onChange={set('residential_address')} rows={2} placeholder="House number, street, area, city" className={`${inputCls} resize-none`} />
          </Field>
          <Field label="Qualification" className="sm:col-span-2">
            <input value={form.qualification} onChange={set('qualification')} placeholder="e.g. NCE English, B.A. Arabic" className={inputCls} />
          </Field>
        </div>

        {/* assignments */}
        <h2 className="mt-7 flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-navy text-[12px] font-extrabold text-white">
            3
          </span>
          Assignments
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Assigned section">
            <select
              value={form.assigned_section_id}
              onChange={(e) => setForm((f) => ({ ...f, assigned_section_id: e.target.value }))}
              className={inputCls}
            >
              <option value="">No section assigned</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[13px] font-bold text-ink">Assigned classes</p>
          {sectionClasses.length === 0 ? (
            <p className="text-sm font-semibold text-ink-2">No classes available.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {sectionClasses.map((c) => {
                const on = classIds.includes(c.id);
                const rtl = /[\u0600-\u06FF]/.test(c.name);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleClass(c.id)}
                    aria-pressed={on}
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold transition ${
                      on
                        ? 'bg-navy text-white ring-2 ring-navy/30'
                        : 'bg-surface text-ink ring-1 ring-line hover:bg-surface-2'
                    } ${rtl ? 'arabic' : ''}`}
                    dir={rtl ? 'rtl' : undefined}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[13px] font-bold text-ink">Assigned subjects</p>
          <div className="flex flex-wrap gap-2">
            {subjects.map((s) => {
              const on = assignedSubjects.includes(s.name);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSubject(s.name)}
                  aria-pressed={on}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold transition ${
                    on
                      ? 'bg-emerald text-white ring-2 ring-emerald/30'
                      : 'bg-surface text-ink ring-1 ring-line hover:bg-surface-2'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onDone}
            className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-bold text-ink-2 transition hover:bg-surface-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald px-7 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-strong disabled:opacity-60"
          >
            {busy ? (
              <>
                <RefreshCw size={16} className="animate-spin" aria-hidden="true" /> Saving…
              </>
            ) : isNew ? (
              <>
                <UserPlus size={16} strokeWidth={2.5} aria-hidden="true" /> Add staff
              </>
            ) : (
              <>Save changes</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ==========================================================================
 * quick view + shared bits
 * ======================================================================== */

function StaffQuickView({ staff, photoUrl, sectionName, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-dark/60 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Staff profile"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel w-full max-w-lg rounded-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-4">
            <StaffPhoto src={photoUrl} alt={staff.full_name} big />
            <div>
              <h3 className="font-display text-lg font-extrabold text-ink">{staff.full_name}</h3>
              <p className="font-mono text-sm font-bold text-ink-2">{staff.staff_id}</p>
              <p className="mt-1 text-sm font-semibold text-ink-2">
                {staff.designation} · {staff.employment_status}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-ink-2 hover:bg-surface-2"
          >
            <X size={18} />
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          <Info label="Phone" value={staff.phone} />
          <Info label="Email" value={staff.email} />
          <Info label="Gender" value={staff.gender} />
          <Info label="Employed" value={staff.employment_date} />
          <Info label="Qualification" value={staff.qualification} />
          <Info label="Section" value={sectionName} />
          <Info label="Address" value={staff.residential_address} wide />
        </dl>

        {staff.assigned_subjects?.length > 0 && (
          <div className="mt-4">
            <p className="text-[13px] font-bold text-ink">Subjects</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {staff.assigned_subjects.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-emerald-tint px-2.5 py-1 text-[11px] font-bold text-emerald-strong ring-1 ring-emerald/40"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function Info({ label, value, wide = false }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="text-[11px] font-extrabold uppercase tracking-wide text-ink-2">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink">{value || '—'}</dd>
    </div>
  );
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-bold text-ink">{label}</span>
      {children}
    </label>
  );
}

function Th({ children }) {
  return (
    <th className="whitespace-nowrap px-3 py-3 text-[12px] font-extrabold uppercase tracking-wide">
      {children}
    </th>
  );
}

function PageBtn({ disabled, onClick, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="rounded-lg border border-line bg-surface p-2 text-ink transition hover:bg-surface-2 disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function StaffPhoto({ src, alt, big = false }) {
  const size = big ? 'h-16 w-16 text-xl' : 'h-9 w-9 text-sm';
  if (src) {
    return <img src={src} alt={alt} className={`${size} rounded-xl object-cover ring-1 ring-line`} />;
  }
  const initial = (alt || '?').trim().charAt(0).toUpperCase();
  return (
    <span
      className={`inline-flex ${size} items-center justify-center rounded-xl bg-navy font-extrabold text-white`}
    >
      {initial}
    </span>
  );
}
