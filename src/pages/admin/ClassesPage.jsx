import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarRange,
  Check,
  Languages,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';

import { useToast } from '../../components/common/Toast.jsx';
import {
  createClass,
  createSession,
  deleteClass,
  fetchClasses,
  fetchSections,
  fetchSessions,
  setActiveSession,
  updateClass,
} from '../../services/structure.js';
import { SECTION_META, SECTION_ORDER, isRtlClass } from '../../lib/sectionMeta.js';

/**
 * Class & Section management.
 *  - all 5 sections with their exact classes (Islamiyya split by category, RTL)
 *  - add / edit / delete Tahfiz levels (admin-configurable)
 *  - academic session create + activate
 */
export default function ClassesPage() {
  const toast = useToast();

  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeSection, setActiveSection] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');

  const [sessionForm, setSessionForm] = useState({ name: '', starts_on: '', ends_on: '' });
  const [sessionBusy, setSessionBusy] = useState(false);

  const [classDialog, setClassDialog] = useState(null); // { id?, name, name_arabic, category }

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, c, ses] = await Promise.all([fetchSections(), fetchClasses(), fetchSessions()]);
      setSections(s);
      setClasses(c);
      setSessions(ses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sectionById = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, s])), [sections]);

  const grouped = useMemo(() => {
    const map = {};
    for (const s of sections) map[s.code] = [];
    for (const c of classes) {
      const code = sectionById[c.section_id]?.code;
      if (code && map[code]) map[code].push(c);
    }
    return map;
  }, [sections, classes, sectionById]);

  const visibleSections = useMemo(() => {
    const ordered = SECTION_ORDER.map((code) => grouped[code]).filter(Boolean);
    if (activeSection === 'all') return ordered;
    const idx = SECTION_ORDER.indexOf(activeSection);
    return idx >= 0 && grouped[activeSection] ? [grouped[activeSection]] : [];
  }, [grouped, activeSection]);

  const islamiyyaCategories = useMemo(() => {
    const seen = [];
    for (const c of grouped.islamiyya || []) {
      if (c.category && !seen.includes(c.category)) seen.push(c.category);
    }
    return seen;
  }, [grouped]);

  function classesFor(list) {
    if (activeSection === 'islamiyya' && activeCategory !== 'all') {
      return list.filter((c) => c.category === activeCategory);
    }
    return list;
  }

  /* ------------------------------------------------------------- sessions */

  async function handleCreateSession(e) {
    e.preventDefault();
    if (!sessionForm.name.trim()) return;
    setSessionBusy(true);
    try {
      await createSession(sessionForm);
      setSessionForm({ name: '', starts_on: '', ends_on: '' });
      toast.push('Academic session created.');
      const ses = await fetchSessions();
      setSessions(ses);
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setSessionBusy(false);
    }
  }

  async function handleActivate(id) {
    try {
      await setActiveSession(id);
      toast.push('Active session switched.');
      setSessions(await fetchSessions());
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    }
  }

  /* ------------------------------------------------------------ Tahfiz CRUD */

  function openAddTahfiz() {
    setClassDialog({ name: '', name_arabic: '', category: '' });
  }

  function openEdit(c) {
    setClassDialog({
      id: c.id,
      name: c.name,
      name_arabic: c.name_arabic || '',
      category: c.category || '',
    });
  }

  async function saveClass(e) {
    e.preventDefault();
    const code = 'tahfiz';
    const section = sections.find((s) => s.code === code);
    if (!section) return;
    try {
      if (classDialog.id) {
        await updateClass(classDialog.id, {
          name: classDialog.name.trim(),
          name_arabic: classDialog.name_arabic.trim() || null,
          category: classDialog.category.trim() || null,
        });
        toast.push('Class updated.');
      } else {
        await createClass({
          sectionId: section.id,
          name: classDialog.name,
          nameArabic: classDialog.name_arabic,
          category: classDialog.category || null,
        });
        toast.push('Tahfiz level added.');
      }
      setClassDialog(null);
      setClasses(await fetchClasses());
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    }
  }

  async function removeClass(c) {
    if (!window.confirm(`Delete "${c.name}"? Students assigned to it will lose their class.`)) return;
    try {
      await deleteClass(c.id);
      toast.push('Class deleted.');
      setClasses(await fetchClasses());
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    }
  }

  /* ---------------------------------------------------------------- render */

  return (
    <div className="flex flex-col gap-6">
      <PageHeader />

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-5 py-8 text-sm font-bold text-ink-2">
          <RefreshCw size={17} className="animate-spin text-emerald" aria-hidden="true" />
          Loading sections and classes…
        </div>
      ) : (
        <>
          {/* ---------------------------------------------- section filter */}
          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <FilterChip
                active={activeSection === 'all'}
                onClick={() => {
                  setActiveSection('all');
                  setActiveCategory('all');
                }}
                icon={Layers}
              >
                All sections
              </FilterChip>
              {SECTION_ORDER.map((code) => (
                <FilterChip
                  key={code}
                  active={activeSection === code}
                  onClick={() => {
                    setActiveSection(code);
                    setActiveCategory('all');
                  }}
                >
                  {SECTION_META[code].label}
                </FilterChip>
              ))}
            </div>

            {activeSection === 'islamiyya' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-2">
                  Category (never mixed)
                </span>
                <FilterChip
                  active={activeCategory === 'all'}
                  onClick={() => setActiveCategory('all')}
                >
                  Both
                </FilterChip>
                {islamiyyaCategories.map((cat) => (
                  <FilterChip
                    key={cat}
                    active={activeCategory === cat}
                    onClick={() => setActiveCategory(cat)}
                    rtl
                  >
                    {cat}
                  </FilterChip>
                ))}
              </div>
            )}
          </div>

          {/* ------------------------------------------------- class cards */}
          <div className="flex flex-col gap-5">
            {visibleSections.map((list, i) => {
              const code =
                activeSection === 'all' ? SECTION_ORDER[i] : activeSection;
              const meta = SECTION_META[code];
              const shown = classesFor(list);
              const total = list.length;

              return (
                <section key={code} className="glass-panel overflow-hidden rounded-2xl">
                  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-3.5 sm:px-5">
                    <div className="flex items-center gap-3">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: meta.accent }}
                      >
                        <BookOpen size={17} strokeWidth={2.3} aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
                          SECTION {code === 'nursery' ? 'A' : code === 'primary' ? 'B' : code === 'secondary' ? 'C' : code === 'islamiyya' ? 'D' : 'E'}:{' '}
                          {meta.label.toUpperCase()}
                        </h2>
                        <p className="text-xs font-semibold text-ink-2">{meta.hint}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-extrabold text-ink ring-1 ring-line">
                        {total} {total === 1 ? 'class' : 'classes'}
                      </span>
                      {code === 'tahfiz' && (
                        <button
                          type="button"
                          onClick={openAddTahfiz}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald px-3.5 py-2 text-[13px] font-extrabold text-white transition hover:bg-emerald-strong"
                        >
                          <Plus size={15} strokeWidth={2.7} aria-hidden="true" />
                          Add level
                        </button>
                      )}
                    </div>
                  </header>

                  {shown.length === 0 ? (
                    <p className="px-5 py-6 text-sm font-semibold text-ink-2">
                      {code === 'tahfiz'
                        ? 'No Tahfiz levels yet — add the first one with the button above.'
                        : 'No classes in this filter.'}
                    </p>
                  ) : (
                    <ul className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
                      {shown.map((c) => (
                        <li
                          key={c.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p
                              className={`truncate text-[15px] font-bold text-ink ${
                                isRtlClass(c.name) ? 'arabic text-lg' : ''
                              }`}
                              lang={isRtlClass(c.name) ? 'ar' : undefined}
                              dir={isRtlClass(c.name) ? 'rtl' : undefined}
                            >
                              {c.name}
                            </p>
                            {c.category && (
                              <p
                                className={`mt-0.5 truncate text-xs font-semibold text-ink-2 ${
                                  isRtlClass(c.category) ? 'arabic' : ''
                                }`}
                                lang={isRtlClass(c.category) ? 'ar' : undefined}
                                dir={isRtlClass(c.category) ? 'rtl' : undefined}
                              >
                                {c.category}
                              </p>
                            )}
                          </div>

                          {code === 'tahfiz' && (
                            <div className="flex shrink-0 gap-1">
                              <IconBtn label="Edit" onClick={() => openEdit(c)}>
                                <Pencil size={15} />
                              </IconBtn>
                              <IconBtn label="Delete" danger onClick={() => removeClass(c)}>
                                <Trash2 size={15} />
                              </IconBtn>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>

          {/* --------------------------------------------------- sessions */}
          <section className="glass-panel overflow-hidden rounded-2xl">
            <header className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3.5 sm:px-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                <CalendarRange size={17} strokeWidth={2.3} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
                  Academic Sessions
                </h2>
                <p className="text-xs font-semibold text-ink-2">
                  Create sessions (e.g. 2026/2027) and choose the active one
                </p>
              </div>
            </header>

            <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-[1fr_320px]">
              <ul className="flex flex-col gap-2.5">
                {sessions.length === 0 && (
                  <li className="text-sm font-semibold text-ink-2">No sessions yet.</li>
                )}
                {sessions.map((s) => (
                  <li
                    key={s.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                      s.is_active
                        ? 'border-emerald/50 bg-emerald-tint'
                        : 'border-line bg-surface'
                    }`}
                  >
                    <div>
                      <p className="text-[15px] font-extrabold text-ink">{s.name}</p>
                      <p className="text-xs font-semibold text-ink-2">
                        {s.starts_on || '?'} → {s.ends_on || '?'}
                      </p>
                    </div>
                    {s.is_active ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
                        <Check size={13} strokeWidth={3} aria-hidden="true" /> Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleActivate(s.id)}
                        className="rounded-xl border border-line bg-surface px-3.5 py-2 text-[13px] font-bold text-ink transition hover:bg-surface-2"
                      >
                        Make active
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCreateSession} className="flex flex-col gap-3 rounded-xl border border-line bg-surface-2 p-4">
                <p className="text-[13px] font-extrabold uppercase tracking-wide text-ink-2">
                  New session
                </p>
                <input
                  value={sessionForm.name}
                  onChange={(e) => setSessionForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  placeholder="2027/2028"
                  className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={sessionForm.starts_on}
                    onChange={(e) => setSessionForm((f) => ({ ...f, starts_on: e.target.value }))}
                    aria-label="Session start date"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald"
                  />
                  <input
                    type="date"
                    value={sessionForm.ends_on}
                    onChange={(e) => setSessionForm((f) => ({ ...f, ends_on: e.target.value }))}
                    aria-label="Session end date"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sessionBusy}
                  className="mt-1 rounded-xl bg-navy px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-navy-dark disabled:opacity-60"
                >
                  {sessionBusy ? 'Adding…' : 'Add session'}
                </button>
              </form>
            </div>
          </section>
        </>
      )}

      {/* ---------------------------------------------------- class dialog */}
      {classDialog && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-dark/60 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Class dialog"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setClassDialog(null);
          }}
        >
          <form onSubmit={saveClass} className="glass-panel w-full max-w-md rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-ink">
                {classDialog.id ? 'Edit Tahfiz level' : 'Add Tahfiz level'}
              </h3>
              <button
                type="button"
                onClick={() => setClassDialog(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-ink-2 hover:bg-surface-2"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-[13px] font-bold text-ink">Level name</span>
              <input
                value={classDialog.name}
                onChange={(e) => setClassDialog((d) => ({ ...d, name: e.target.value }))}
                required
                autoFocus
                placeholder="e.g. Level 1 — Juz 1"
                className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none focus:border-emerald"
              />
            </label>

            <label className="mt-3 block">
              <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-ink">
                <Languages size={14} aria-hidden="true" /> Arabic name (optional)
              </span>
              <input
                value={classDialog.name_arabic}
                onChange={(e) => setClassDialog((d) => ({ ...d, name_arabic: e.target.value }))}
                dir="rtl"
                lang="ar"
                placeholder="اسم المستوى بالعربية"
                className="arabic w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-base font-semibold text-ink outline-none focus:border-emerald"
              />
            </label>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setClassDialog(null)}
                className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink-2 hover:bg-surface-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function PageHeader() {
  return (
    <div className="glass-panel flex flex-wrap items-end justify-between gap-3 rounded-2xl px-5 py-4">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
          Structure
        </p>
        <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
          Classes &amp; Sections
        </h1>
        <p className="mt-1 text-sm font-semibold text-ink-2">
          Five sections, their exact classes, Tahfiz levels and academic sessions
        </p>
      </div>
    </div>
  );
}

function FilterChip({ active, onClick, children, icon: Icon, rtl = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold transition ${
        active
          ? 'bg-navy text-white ring-2 ring-navy/30'
          : 'bg-surface text-ink ring-1 ring-line hover:bg-surface-2'
      } ${rtl ? 'arabic' : ''}`}
      dir={rtl ? 'rtl' : undefined}
    >
      {Icon && <Icon size={15} strokeWidth={2.4} aria-hidden="true" />}
      {children}
    </button>
  );
}

function IconBtn({ label, onClick, danger = false, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 transition ${
        danger
          ? 'text-rose-600 hover:bg-rose-50'
          : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}
