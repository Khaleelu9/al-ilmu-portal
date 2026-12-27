import { useMemo, useState } from 'react';
import { BookOpenCheck, Calculator, Save } from 'lucide-react';

import { useToast } from '../../common/Toast.jsx';
import {
  classes,
  demoAccounts,
  gradeFor,
  scoreLimits,
  studentsInClass,
  subjects,
} from '../../../data/mockData.js';

/**
 * CA / Exam entry: CA is out of 40, Exam out of 60, total auto-calculates
 * to /100 and the grade band is derived live.
 */
export default function GradeEntryForm() {
  const { push } = useToast();
  const assigned = demoAccounts.teacher.assignedClasses;

  const [classId, setClassId] = useState(assigned[0]);
  const [track, setTrack] = useState('islamiyya');
  const [subject, setSubject] = useState(subjects.islamiyya[0]);
  const [studentId, setStudentId] = useState('');
  const [ca, setCa] = useState('');
  const [exam, setExam] = useState('');
  const [remark, setRemark] = useState('');

  const roster = useMemo(() => studentsInClass(classId), [classId]);

  const subjectList = track === 'western' ? subjects.western : subjects.islamiyya;
  const activeStudent = roster.find((s) => s.id === studentId);

  const caNum = clampNumber(ca, scoreLimits.ca);
  const examNum = clampNumber(exam, scoreLimits.exam);
  const total = caNum + examNum;
  const band = gradeFor(total);

  const reset = () => {
    setCa('');
    setExam('');
    setRemark('');
    setStudentId('');
  };

  const submit = (e) => {
    e.preventDefault();
    if (!studentId) {
      push('Choose a student first.', { tone: 'info' });
      return;
    }
    if (ca === '' || exam === '') {
      push('Enter both the CA and exam scores.', { tone: 'info' });
      return;
    }

    push(
      `${subject} saved for ${activeStudent?.name} — ${caNum} + ${examNum} = ${total} (${band.grade})`,
    );
    reset();
  };

  return (
    <section
      id="grades"
      className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-sky text-white ring-1 ring-white/40">
            <BookOpenCheck size={18} strokeWidth={2.3} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
              Upload CA &amp; Exam Grades
            </h2>
            <p className="text-[12.5px] text-slate-500">
              CA out of {scoreLimits.ca} · Exam out of {scoreLimits.exam} · Total out of{' '}
              {scoreLimits.total}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Inputs */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            id="grade-class"
            label="Class"
            value={classId}
            onChange={(v) => {
              setClassId(v);
              setStudentId('');
            }}
            options={classes
              .filter((c) => assigned.includes(c.id))
              .map((c) => ({ value: c.id, label: c.name }))}
          />

          <div>
            <span className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Subject track
            </span>
            <div className="mt-1.5 flex gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {[
                { id: 'western', label: 'Western' },
                { id: 'islamiyya', label: 'Islamiyya / Tahfiz' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTrack(t.id);
                    setSubject(t.id === 'western' ? subjects.western[0] : subjects.islamiyya[0]);
                  }}
                  className={`flex-1 rounded-lg px-2 py-2 text-[12.5px] font-bold transition ${
                    track === t.id
                      ? 'bg-brand-blue text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <Select
            id="grade-subject"
            label="Subject"
            value={subject}
            onChange={setSubject}
            options={subjectList.map((s) => ({ value: s, label: s }))}
          />

          <Select
            id="grade-student"
            label="Student"
            value={studentId}
            onChange={setStudentId}
            placeholder="Select student…"
            options={roster.map((s) => ({ value: s.id, label: `${s.name} (${s.id})` }))}
          />

          <NumberField
            id="grade-ca"
            label={`CA Score (max ${scoreLimits.ca})`}
            value={ca}
            onChange={setCa}
            max={scoreLimits.ca}
            placeholder="0"
          />

          <NumberField
            id="grade-exam"
            label={`Exam Score (max ${scoreLimits.exam})`}
            value={exam}
            onChange={setExam}
            max={scoreLimits.exam}
            placeholder="0"
          />

          <div className="sm:col-span-2">
            <label
              htmlFor="grade-remark"
              className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500"
            >
              Teacher remark (optional)
            </label>
            <input
              id="grade-remark"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="e.g. Excellent in memorisation, improve spelling."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-sky focus:ring-2 focus:ring-brand-sky/25"
            />
          </div>
        </div>

        {/* Live calculator */}
        <div className="flex flex-col rounded-2xl bg-gradient-to-br from-brand-blue to-brand-sky p-4 text-white ring-1 ring-white/30">
          <p className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-brand-gold">
            <Calculator size={14} aria-hidden="true" /> Auto calculation
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <ScoreBox label="CA / 40" value={caNum} />
            <ScoreBox label="Exam / 60" value={examNum} />
          </div>

          <div className="mt-2 rounded-xl bg-white/15 px-3 py-3 text-center ring-1 ring-white/25">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-100">Total / 100</p>
            <p className="font-display text-4xl font-extrabold tabular-nums">{total}</p>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl bg-white/15 px-3 py-2.5 ring-1 ring-white/25">
            <span className="text-[12.5px] font-bold text-sky-100">Grade</span>
            <span className="font-display text-2xl font-extrabold text-brand-gold">{band.grade}</span>
          </div>

          <p className="mt-2 text-center text-[12.5px] font-semibold text-white/85">{band.label}</p>

          <p className="mt-auto pt-3 text-center text-[11.5px] leading-snug text-white/70">
            {activeStudent ? `${activeStudent.name} · ${subject}` : 'Select a student to begin'}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row lg:col-span-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
          >
            <Save size={16} strokeWidth={2.4} aria-hidden="true" />
            Save grade
          </button>
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-slate-100 px-5 py-3.5 text-sm font-bold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-200"
          >
            Clear
          </button>
        </div>
      </form>

      {/* Grading scale reference */}
      <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
          Grading scale
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            { g: 'A', r: '70 – 100 · Excellent' },
            { g: 'B', r: '60 – 69 · Very Good' },
            { g: 'C', r: '50 – 59 · Good' },
            { g: 'D', r: '45 – 49 · Pass' },
            { g: 'F', r: '0 – 44 · Fail' },
          ].map((b) => (
            <span
              key={b.g}
              className="rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-600 ring-1 ring-slate-200"
            >
              <strong className="mr-1.5 text-brand-blue">{b.g}</strong>
              {b.r}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function clampNumber(value, max) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n) || n < 0) return 0;
  return Math.min(n, max);
}

function Select({ id, label, value, onChange, options, placeholder }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-sky focus:bg-white focus:ring-2 focus:ring-brand-sky/25"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function NumberField({ id, label, value, onChange, max, placeholder }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        max={max}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base font-bold tabular-nums text-slate-800 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-brand-sky focus:ring-2 focus:ring-brand-sky/25"
      />
    </div>
  );
}

function ScoreBox({ label, value }) {
  return (
    <div className="rounded-xl bg-white/15 px-2 py-2.5 ring-1 ring-white/25">
      <p className="text-[10.5px] font-bold uppercase tracking-wider text-sky-100">{label}</p>
      <p className="font-display text-2xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}
