import { Printer } from 'lucide-react';
import { gradeFor, scoreLimits, schoolInfo, termResults } from '../../../data/mockData.js';

/**
 * Term results sheet — deliberately crisp and high-contrast (not glass)
 * so it reads cleanly on a phone and prints properly.
 */
export default function ResultTable() {
  const rows = termResults.subjects.map((r) => {
    const total = r.ca + r.exam;
    return { ...r, total, ...gradeFor(total) };
  });

  const grandTotal = rows.reduce((sum, r) => sum + r.total, 0);
  const average = rows.length ? Math.round(grandTotal / rows.length) : 0;
  const overall = gradeFor(average);

  const print = () => window.print();

  return (
    <section
      id="results"
      className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5"
    >
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
            Term Results
          </h2>
          <p className="text-[12.5px] text-slate-500">
            {termResults.session} · {termResults.term}
          </p>
        </div>

        <button
          type="button"
          onClick={print}
          className="inline-flex items-center gap-2 rounded-xl border border-brand-blue/25 bg-white px-4 py-2.5 text-[13.5px] font-bold text-brand-blue transition hover:bg-brand-blue hover:text-white"
        >
          <Printer size={16} strokeWidth={2.3} aria-hidden="true" />
          Print result slip
        </button>
      </div>

      {/* Print-only letterhead */}
      <div className="hidden print:block">
        <div style={{ textAlign: 'center', borderBottom: '2px solid #0F4C81', paddingBottom: 8 }}>
          <p style={{ fontSize: 17, fontWeight: 800, color: '#0F4C81', margin: 0 }}>
            {schoolInfo.name}
          </p>
          <p style={{ fontSize: 13, margin: '2px 0 0' }}>{schoolInfo.address.full}</p>
          <p style={{ fontSize: 12, margin: '2px 0 0' }}>Phone: {schoolInfo.phone}</p>
          <p style={{ fontSize: 14, fontWeight: 700, margin: '6px 0 0' }}>
            STUDENT RESULT SLIP — {termResults.session} {termResults.term}
          </p>
        </div>
      </div>

      {/* Summary row */}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
        {[
          { k: 'Student', v: 'Aisha M. Bello' },
          { k: 'Student ID', v: termResults.studentId },
          { k: 'Class', v: 'JSS 2' },
          { k: 'Average', v: `${average}% · ${overall.grade}` },
        ].map((s) => (
          <div key={s.k} className="rounded-xl bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-200/70">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {s.k}
            </p>
            <p className="mt-0.5 font-display text-sm font-extrabold text-brand-blue-dark">{s.v}</p>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-slate-200 md:block">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead className="bg-brand-blue text-white">
            <tr className="text-[11.5px] font-bold uppercase tracking-[0.1em]">
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3 text-center">CA ({scoreLimits.ca})</th>
              <th className="px-4 py-3 text-center">Exam ({scoreLimits.exam})</th>
              <th className="px-4 py-3 text-center">Total ({scoreLimits.total})</th>
              <th className="px-4 py-3 text-center">Grade</th>
              <th className="px-4 py-3">Teacher remark</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((r) => (
              <tr key={r.subject} className="transition hover:bg-slate-50">
                <td className="px-4 py-2.5 text-[13.5px] font-semibold text-slate-800">{r.subject}</td>
                <td className="px-4 py-2.5 text-center text-[13.5px] tabular-nums text-slate-700">
                  {r.ca}
                </td>
                <td className="px-4 py-2.5 text-center text-[13.5px] tabular-nums text-slate-700">
                  {r.exam}
                </td>
                <td className="px-4 py-2.5 text-center font-bold tabular-nums text-brand-blue-dark">
                  {r.total}
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[13px] font-extrabold ${
                      r.grade === 'A'
                        ? 'bg-emerald-100 text-emerald-700'
                        : r.grade === 'B'
                          ? 'bg-sky-100 text-sky-700'
                          : r.grade === 'C'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {r.grade}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-[13px] text-slate-600">{r.remark}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-100">
            <tr>
              <td className="px-4 py-3 text-[13px] font-extrabold uppercase tracking-wide text-slate-600">
                Overall
              </td>
              <td className="px-4 py-3 text-center text-[13px] font-bold tabular-nums text-slate-700">
                {rows.reduce((s, r) => s + r.ca, 0)}
              </td>
              <td className="px-4 py-3 text-center text-[13px] font-bold tabular-nums text-slate-700">
                {rows.reduce((s, r) => s + r.exam, 0)}
              </td>
              <td className="px-4 py-3 text-center font-extrabold tabular-nums text-brand-blue-dark">
                {grandTotal}
              </td>
              <td className="px-4 py-3 text-center font-extrabold text-brand-blue-dark">
                {overall.grade}
              </td>
              <td className="px-4 py-3 text-[13px] font-semibold text-slate-700">
                Average {average}% — {overall.label}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="mt-4 flex flex-col gap-2 md:hidden">
        {rows.map((r) => (
          <li key={r.subject} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13.5px] font-bold leading-snug text-slate-800">{r.subject}</p>
              <span
                className={`inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md px-1.5 text-[12px] font-extrabold ${
                  r.grade === 'A'
                    ? 'bg-emerald-100 text-emerald-700'
                    : r.grade === 'B'
                      ? 'bg-sky-100 text-sky-700'
                      : r.grade === 'C'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-rose-100 text-rose-700'
                }`}
              >
                {r.grade}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
              <MiniStat label={`CA/${scoreLimits.ca}`} value={r.ca} />
              <MiniStat label={`Exam/${scoreLimits.exam}`} value={r.exam} />
              <MiniStat label={`Total/${scoreLimits.total}`} value={r.total} strong />
            </div>

            <p className="mt-2 text-[12.5px] italic leading-snug text-slate-500">{r.remark}</p>
          </li>
        ))}
      </ul>

      {/* Remarks */}
      <div className="mt-4 rounded-2xl border border-brand-gold/40 bg-amber-50/70 p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
          Form teacher&apos;s remark
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{termResults.teacherRemark}</p>
        <p className="mt-2 text-[12.5px] font-semibold text-slate-500">
          — {termResults.formTeacher}, JSS 2
        </p>
      </div>
    </section>
  );
}

function MiniStat({ label, value, strong }) {
  return (
    <div className="rounded-lg bg-slate-50 px-1.5 py-1.5 ring-1 ring-slate-200/70">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p
        className={`text-[15px] tabular-nums ${strong ? 'font-extrabold text-brand-blue-dark' : 'font-bold text-slate-700'}`}
      >
        {value}
      </p>
    </div>
  );
}
