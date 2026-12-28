import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from 'lucide-react';

import { useToast } from '../../components/common/Toast.jsx';
import { createStudent, listStudents, studentPhotoUrl } from '../../services/students.js';
import { fetchClasses, fetchSections } from '../../services/structure.js';
import { isRtlClass } from '../../lib/sectionMeta.js';
import StudentForm, { STUDENT_STATUSES } from '../../components/admin/StudentForm.jsx';

const STATUSES = STUDENT_STATUSES;
const PAGE_SIZE = 12;

/**
 * Student management: the searchable, filterable, sortable, paginated and
 * printable directory, plus the 18-field registration form (mode="register").
 */
export default function StudentsPage({ mode = 'directory' }) {
  const toast = useToast();
  const navigate = useNavigate();

  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [structureError, setStructureError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [s, c] = await Promise.all([fetchSections(), fetchClasses()]);
        if (!alive) return;
        setSections(s);
        setClasses(c);
      } catch (err) {
        if (alive) setStructureError(err.message);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (mode === 'register') {
    return (
      <RegisterView
        sections={sections}
        classes={classes}
        structureError={structureError}
        onDone={() => navigate('/dashboard/students')}
        onCancel={() => navigate('/dashboard/students')}
        toast={toast}
      />
    );
  }

  return (
    <DirectoryView
      sections={sections}
      classes={classes}
      structureError={structureError}
      toast={toast}
    />
  );
}

/* ==========================================================================
 * DIRECTORY
 * ======================================================================== */

function DirectoryView({ sections, classes, structureError }) {
  const [search, setSearch] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [classId, setClassId] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('admission_date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [photoUrls, setPhotoUrls] = useState({});

  const sectionById = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, s])), [sections]);
  const classById = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c])), [classes]);

  // Reset to page 1 whenever a filter changes.
  useEffect(() => {
    setPage(1);
  }, [search, sectionId, classId, status, sortBy, sortDir]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { rows: data, total: count } = await listStudents({
        search,
        sectionId: sectionId || null,
        classId: classId || null,
        status: status || null,
        page,
        pageSize: PAGE_SIZE,
        sortBy,
        sortDir,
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
  }, [search, sectionId, classId, status, page, sortBy, sortDir]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 300 : 0); // debounce typing
    return () => window.clearTimeout(t);
  }, [load, search]);

  // Resolve signed photo URLs for the current page only.
  useEffect(() => {
    let alive = true;
    (async () => {
      for (const r of rows) {
        if (!r.photo_path) continue;
        const url = await studentPhotoUrl(r.photo_path);
        if (alive && url) setPhotoUrls((m) => ({ ...m, [r.id]: url }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [rows]);

  const classOptions = useMemo(() => {
    if (!sectionId) return classes;
    return classes.filter((c) => c.section_id === sectionId);
  }, [classes, sectionId]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function toggleSort(column) {
    if (sortBy === column) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(column === 'full_name' ? 'asc' : 'desc');
    }
  }

  const filtersActive = Boolean(search || sectionId || classId || status);

  return (
    <div className="flex flex-col gap-5">
      <div className="glass-panel flex flex-wrap items-end justify-between gap-3 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
            Student management
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Student Directory
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            {total} {total === 1 ? 'record' : 'records'} · search, filter, sort and print
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-surface-2"
          >
            <Printer size={16} strokeWidth={2.3} aria-hidden="true" /> Print
          </button>
          <Link
            to="/dashboard/students/new"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-strong"
          >
            <UserPlus size={16} strokeWidth={2.5} aria-hidden="true" /> Register student
          </Link>
        </div>
      </div>

      {structureError && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {structureError}
        </p>
      )}

      {/* ------------------------------------------------------- filters */}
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
                placeholder="Name, admission no, parent, phone…"
                className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm font-semibold text-ink outline-none transition focus:border-emerald"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Section</span>
            <select
              value={sectionId}
              onChange={(e) => {
                setSectionId(e.target.value);
                setClassId('');
              }}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald lg:w-44"
            >
              <option value="">All sections</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Class</span>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald lg:w-52"
            >
              <option value="">All classes</option>
              {classOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald lg:w-40"
            >
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          {filtersActive && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSectionId('');
                setClassId('');
                setStatus('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-bold text-ink-2 transition hover:bg-surface-2"
            >
              <X size={15} aria-hidden="true" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* -------------------------------------------------------- table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        {error && (
          <p className="border-b border-line bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700">
            {error}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="data-table w-full min-w-[940px] text-left">
            <thead>
              <tr>
                <Th>Photo</Th>
                <SortableTh col="admission_no" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort}>
                  Admission No
                </SortableTh>
                <SortableTh col="full_name" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort}>
                  Name
                </SortableTh>
                <SortableTh col="gender" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort}>
                  Gender
                </SortableTh>
                <Th>Section</Th>
                <Th>Class</Th>
                <Th>Parent</Th>
                <Th>Phone</Th>
                <SortableTh
                  col="admission_date"
                  sortBy={sortBy}
                  sortDir={sortDir}
                  onSort={toggleSort}
                >
                  Admitted
                </SortableTh>
                <SortableTh col="status" sortBy={sortBy} sortDir={sortDir} onSort={toggleSort}>
                  Status
                </SortableTh>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} className="px-5 py-10 text-center text-sm font-bold text-ink-2">
                    <RefreshCw
                      size={16}
                      className="mr-2 inline animate-spin text-emerald"
                      aria-hidden="true"
                    />
                    Loading students…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-5 py-12 text-center">
                    <p className="text-[15px] font-extrabold text-ink">No students found</p>
                    <p className="mt-1 text-sm font-semibold text-ink-2">
                      {filtersActive
                        ? 'Try clearing the filters, or register the first student.'
                        : 'Register the first student to get started.'}
                    </p>
                    <Link
                      to="/dashboard/students/new"
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong"
                    >
                      <Plus size={16} aria-hidden="true" /> Register student
                    </Link>
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const section = sectionById[r.section_id];
                  const cls = classById[r.class_id];
                  const clsRtl = cls && isRtlClass(cls.name);
                  return (
                    <tr key={r.id}>
                      <td className="px-3 py-2.5">
                        <Photo src={photoUrls[r.id]} alt={r.full_name} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[13px] font-bold text-ink">
                        {r.admission_no}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-bold text-ink">{r.full_name}</p>
                        {r.arabic_name && (
                          <p className="arabic text-sm text-ink-2" lang="ar" dir="rtl">
                            {r.arabic_name}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                        {r.gender}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                        {section?.name || '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`text-sm font-semibold text-ink ${clsRtl ? 'arabic' : ''}`}
                          lang={clsRtl ? 'ar' : undefined}
                          dir={clsRtl ? 'rtl' : undefined}
                        >
                          {cls?.name || '—'}
                        </span>
                      </td>
                      <td className="max-w-[160px] truncate px-3 py-2.5 text-sm font-semibold text-ink">
                        {r.parent_guardian_name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                        {r.parent_phone}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-ink">
                        {r.admission_date}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusPill status={r.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex gap-1">
                          <Link
                            to={`/dashboard/students/${r.id}`}
                            aria-label={`View ${r.full_name}`}
                            title="View profile"
                            className="rounded-lg p-2 text-navy hover:bg-surface-2"
                          >
                            <Eye size={16} />
                          </Link>
                          <Link
                            to={`/dashboard/students/${r.id}?edit=1`}
                            aria-label={`Edit ${r.full_name}`}
                            title="Edit"
                            className="rounded-lg p-2 text-ink-2 hover:bg-surface-2"
                          >
                            <Pencil size={16} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* -------------------------------------------------- pagination */}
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
    </div>
  );
}

/* ==========================================================================
 * REGISTER (18-field form, shared component)
 * ======================================================================== */

function RegisterView({ sections, classes, structureError, onDone, onCancel, toast }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(payload, photoFile) {
    setError('');
    setBusy(true);
    try {
      const saved = await createStudent(payload, photoFile);
      toast.push(`Registered ${saved.full_name} — admission no ${saved.admission_no}`);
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
            Student management
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Register New Student
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            Admission number is generated automatically when you save
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-surface-2"
        >
          Back to directory
        </button>
      </div>

      <StudentForm
        sections={sections}
        classes={classes}
        submitting={busy}
        error={error || structureError}
        onSubmit={handleSubmit}
        onCancel={onCancel}
      />
    </div>
  );
}

/* ==========================================================================
 * shared bits
 * ======================================================================== */

function Th({ children }) {
  return (
    <th className="whitespace-nowrap px-3 py-3 text-[12px] font-extrabold uppercase tracking-wide">
      {children}
    </th>
  );
}

function SortableTh({ col, sortBy, sortDir, onSort, children }) {
  const active = sortBy === col;
  return (
    <th className="whitespace-nowrap px-3 py-3">
      <button
        type="button"
        onClick={() => onSort(col)}
        className={`inline-flex items-center gap-1 text-[12px] font-extrabold uppercase tracking-wide ${
          active ? 'text-emerald-strong' : 'text-ink hover:text-emerald-strong'
        }`}
      >
        {children}
        <span aria-hidden="true" className={active ? 'opacity-100' : 'opacity-40'}>
          {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
        </span>
      </button>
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

function Photo({ src, alt }) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className="h-9 w-9 rounded-lg object-cover ring-1 ring-line"
        loading="lazy"
      />
    );
  }
  const initial = (alt || '?').trim().charAt(0).toUpperCase();
  return (
    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-sm font-extrabold text-white">
      {initial}
    </span>
  );
}

function StatusPill({ status }) {
  const skin =
    status === 'Active'
      ? 'bg-emerald-tint text-emerald-strong ring-emerald/40'
      : status === 'Transferred'
        ? 'bg-gold-tint text-gold-strong ring-gold/40'
        : 'bg-rose-50 text-rose-700 ring-rose-300';
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ring-inset ${skin}`}
    >
      {status}
    </span>
  );
}
