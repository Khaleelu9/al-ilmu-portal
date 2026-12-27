import { useMemo, useState } from 'react';
import { Pencil, Save, Search, Trash2, UserPlus, X } from 'lucide-react';
import StatusBadge, { mealPlanSkin } from '../../common/StatusBadge.jsx';
import {
  classes,
  classNameOf,
  mealPlanLabel,
  students as seedStudents,
  teachers as seedTeachers,
} from '../../../data/mockData.js';

/**
 * Searchable student + teacher directory.
 * Edit / Delete act on local state only (Phase 1) — swap for API calls later.
 */
export default function UserManagementTable() {
  const [rows, setRows] = useState(() => buildRows());
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== 'all' && r.kind !== filter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        (r.className || '').toLowerCase().includes(q) ||
        r.roleLabel.toLowerCase().includes(q)
      );
    });
  }, [rows, query, filter]);

  const startEdit = (row) => {
    setEditingId(row.id);
    setDraft({ ...row });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(null);
  };

  const saveEdit = () => {
    setRows((list) => list.map((r) => (r.id === draft.id ? { ...draft } : r)));
    cancelEdit();
  };

  const removeRow = (id) => {
    // Guard against accidental deletes in the demo.
    if (!window.confirm('Remove this record? (local demo data only)')) return;
    setRows((list) => list.filter((r) => r.id !== id));
    if (editingId === id) cancelEdit();
  };

  const addRow = () => {
    const kind = filter === 'teacher' ? 'teacher' : 'student';
    const id =
      kind === 'teacher'
        ? `TCH-${String(rows.filter((r) => r.kind === 'teacher').length + 1).padStart(3, '0')}`
        : `AIW-2026-${String(rows.filter((r) => r.kind === 'student').length + 1).padStart(3, '0')}`;

    const row = {
      id,
      kind,
      name: kind === 'teacher' ? 'New Teacher' : 'New Student',
      roleLabel: kind === 'teacher' ? 'Teacher' : 'Student',
      className: kind === 'teacher' ? '—' : 'Nursery A',
      classId: kind === 'teacher' ? null : 'nursery-a',
      mealPlan: kind === 'student' ? 'home' : null,
      status: 'active',
      phone: '—',
    };

    setRows((list) => [row, ...list]);
    setFilter(kind);
    setQuery('');
    startEdit(row);
  };

  return (
    <section id="users" className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
            User Management
          </h2>
          <p className="text-[12.5px] text-slate-500">
            {rows.length} records · students and teachers
          </p>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-3.5 py-2.5 text-[13px] font-bold text-white transition hover:brightness-110"
        >
          <UserPlus size={15} strokeWidth={2.4} aria-hidden="true" />
          Add record
        </button>
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ID, class or role…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-sky focus:ring-2 focus:ring-brand-sky/25"
          />
        </div>

        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'student', label: 'Students' },
            { id: 'teacher', label: 'Teachers' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition ${
                filter === f.id
                  ? 'bg-brand-blue text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop table — crisp & high contrast on purpose */}
      <div className="mt-4 hidden overflow-hidden rounded-2xl border border-slate-200 md:block">
        <table className="w-full border-collapse bg-white text-left">
          <thead className="bg-slate-100">
            <tr className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Meal plan</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((row) =>
              editingId === row.id ? (
                <tr key={row.id} className="bg-sky-50/60">
                  <td className="px-3 py-2.5">
                    <EditInput
                      value={draft.name}
                      onChange={(v) => setDraft({ ...draft, name: v })}
                      aria-label="Name"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-xs text-slate-500">{row.id}</span>
                  </td>
                  <td className="px-3 py-2.5 text-[13px] text-slate-600">{row.roleLabel}</td>
                  <td className="px-3 py-2.5">
                    {row.kind === 'student' ? (
                      <select
                        value={draft.classId}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            classId: e.target.value,
                            className: classNameOf(e.target.value),
                          })
                        }
                        aria-label="Class"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[13px] outline-none focus:border-brand-sky"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-[13px] text-slate-600">{row.className}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {row.kind === 'student' ? (
                      <select
                        value={draft.mealPlan}
                        onChange={(e) => setDraft({ ...draft, mealPlan: e.target.value })}
                        aria-label="Meal plan"
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[13px] outline-none focus:border-brand-sky"
                      >
                        <option value="school">School Meal Plan</option>
                        <option value="home">Home Food</option>
                      </select>
                    ) : (
                      <span className="text-[13px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={draft.status}
                      onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                      aria-label="Status"
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[13px] outline-none focus:border-brand-sky"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-end gap-1.5">
                      <IconButton label="Save" onClick={saveEdit} tone="emerald">
                        <Save size={15} />
                      </IconButton>
                      <IconButton label="Cancel" onClick={cancelEdit} tone="slate">
                        <X size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={row.id} className="transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-blue/85 to-brand-sky text-[11px] font-extrabold text-white">
                        {initials(row.name)}
                      </span>
                      <span className="text-[13.5px] font-semibold text-slate-800">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{row.id}</td>
                  <td className="px-4 py-3">
                    <StatusBadge skin={row.kind === 'teacher' ? 'gold' : 'blue'}>
                      {row.roleLabel}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-[13px] font-medium text-slate-700">{row.className}</td>
                  <td className="px-4 py-3">
                    {row.kind === 'student' ? (
                      <StatusBadge skin={mealPlanSkin(row.mealPlan)}>
                        {row.mealPlan === 'school' ? 'Meal plan' : 'Home food'}
                      </StatusBadge>
                    ) : (
                      <span className="text-[13px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge skin={row.status === 'active' ? 'emerald' : 'red'}>
                      {row.status === 'active' ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <IconButton label="Edit" onClick={() => startEdit(row)} tone="blue">
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton label="Delete" onClick={() => removeRow(row.id)} tone="red">
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>

        {filtered.length === 0 && <EmptyState />}
      </div>

      {/* Mobile cards */}
      <ul className="mt-4 flex flex-col gap-2.5 md:hidden">
        {filtered.map((row) => (
          <li
            key={row.id}
            className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            {editingId === row.id ? (
              <div className="flex flex-col gap-2.5">
                <EditInput
                  value={draft.name}
                  onChange={(v) => setDraft({ ...draft, name: v })}
                  aria-label="Name"
                />
                {row.kind === 'student' && (
                  <>
                    <select
                      value={draft.classId}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          classId: e.target.value,
                          className: classNameOf(e.target.value),
                        })
                      }
                      aria-label="Class"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-sky"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={draft.mealPlan}
                      onChange={(e) => setDraft({ ...draft, mealPlan: e.target.value })}
                      aria-label="Meal plan"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-sky"
                    >
                      <option value="school">School Meal Plan</option>
                      <option value="home">Home Food</option>
                    </select>
                  </>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2.5 text-sm font-bold text-white"
                  >
                    <Save size={15} /> Save
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-200 py-2.5 text-sm font-bold text-slate-600"
                  >
                    <X size={15} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">{row.name}</p>
                    <p className="font-mono text-[11.5px] text-slate-500">{row.id}</p>
                  </div>
                  <StatusBadge skin={row.kind === 'teacher' ? 'gold' : 'blue'}>
                    {row.roleLabel}
                  </StatusBadge>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <Chip>{row.className}</Chip>
                  {row.kind === 'student' && (
                    <StatusBadge skin={mealPlanSkin(row.mealPlan)}>
                      {mealPlanLabel(row.mealPlan)}
                    </StatusBadge>
                  )}
                  <StatusBadge skin={row.status === 'active' ? 'emerald' : 'red'}>
                    {row.status === 'active' ? 'Active' : 'Inactive'}
                  </StatusBadge>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-blue/10 py-2 text-[13px] font-bold text-brand-blue"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-50 py-2 text-[13px] font-bold text-rose-600"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
        {filtered.length === 0 && <EmptyState />}
      </ul>
    </section>
  );
}

function buildRows() {
  const studentRows = seedStudents.map((s) => ({
    id: s.id,
    kind: 'student',
    name: s.name,
    roleLabel: 'Student',
    className: classNameOf(s.classId),
    classId: s.classId,
    mealPlan: s.mealPlan,
    status: s.status,
    phone: s.phone,
  }));

  const teacherRows = seedTeachers.map((t) => ({
    id: t.id,
    kind: 'teacher',
    name: t.name,
    roleLabel: 'Teacher',
    className: t.classes.map(classNameOf).join(', '),
    classId: null,
    mealPlan: null,
    status: t.status,
    phone: t.phone,
  }));

  return [...studentRows, ...teacherRows];
}

/* ---- helpers -------------------------------------------------------- */

function Chip({ children }) {
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-bold text-slate-600 ring-1 ring-slate-200">
      {children}
    </span>
  );
}

function EditInput({ value, onChange, ...rest }) {
  return (
    <input
      {...rest}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-brand-sky"
    />
  );
}

const TONES = {
  blue: 'bg-brand-blue/10 text-brand-blue hover:bg-brand-blue/20',
  emerald: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100',
  slate: 'bg-slate-100 text-slate-600 hover:bg-slate-200',
  red: 'bg-rose-50 text-rose-600 hover:bg-rose-100',
};

function IconButton({ label, onClick, tone = 'blue', children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${TONES[tone]}`}
    >
      {children}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
      <p className="text-sm font-bold text-slate-500">No matching records</p>
      <p className="mt-1 text-[13px] text-slate-400">Try a different name, ID or class.</p>
    </div>
  );
}

function initials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}
