import { useMemo } from 'react';
import { CalendarCheck, ClipboardList, Layers, Users, FileSpreadsheet, Sparkles } from 'lucide-react';

import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import AttendanceModule from '../../components/dashboard/teacher/AttendanceModule.jsx';
import GradeEntryForm from '../../components/dashboard/teacher/GradeEntryForm.jsx';
import {
  classNameOf,
  demoAccounts,
  studentsInClass,
  subjects,
} from '../../data/mockData.js';

export default function TeacherDashboard() {
  const teacher = demoAccounts.teacher;

  const stats = useMemo(() => {
    const assigned = teacher.assignedClasses;
    const total = assigned.reduce((sum, id) => sum + studentsInClass(id).length, 0);
    return { classes: assigned.length, total };
  }, [teacher]);

  return (
    <div className="flex flex-col gap-5">
      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Layers}
          label="Assigned Classes"
          value={stats.classes}
          hint={teacher.assignedClasses.map(classNameOf).join(' · ')}
          accent="blue"
        />
        <StatCard
          icon={Users}
          label="Total Students"
          value={stats.total}
          hint="Across your classes"
          accent="sky"
        />
        <StatCard
          icon={CalendarCheck}
          label="Today's Attendance"
          value="94%"
          hint="112 of 119 marked present"
          accent="emerald"
        />
        <StatCard
          icon={ClipboardList}
          label="Pending Grades"
          value={6}
          hint="CA & exam entries to upload"
          accent="gold"
        />
      </section>

      {/* Teacher summary strip */}
      <section className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-orange">
            Signed in as
          </p>
          <p className="font-display text-lg font-extrabold text-brand-blue-dark sm:text-xl">
            {teacher.name}
          </p>
          <p className="text-[13px] text-slate-600">{teacher.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {teacher.subjects.map((s) => (
            <StatusBadge key={s} skin={s.includes('Tahfiz') || s.includes("Qur'an") ? 'orange' : 'blue'}>
              {s}
            </StatusBadge>
          ))}
        </div>
      </section>

      {/* Class + subject overview */}
      <section className="rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
              Your classes at a glance
            </h2>
            <p className="text-[12.5px] text-slate-500">Roll size per assigned class</p>
          </div>
          <Sparkles size={18} className="text-brand-gold" aria-hidden="true" />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {teacher.assignedClasses.map((id) => {
            const roll = studentsInClass(id);
            return (
              <div
                key={id}
                className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <FileSpreadsheet size={16} strokeWidth={2.3} aria-hidden="true" />
                  </span>
                  <StatusBadge skin="emerald">Active</StatusBadge>
                </div>
                <p className="mt-2.5 font-display text-base font-extrabold text-brand-blue-dark">
                  {classNameOf(id)}
                </p>
                <p className="text-[13px] text-slate-500">
                  {roll.length} student{roll.length === 1 ? '' : 's'} on roll
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-sky to-brand-blue"
                    style={{ width: `${Math.min(100, roll.length * 8)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-[12.5px] text-slate-500">
          Subjects taught: {subjects.islamiyya.slice(0, 4).join(', ')} — plus Western subjects
          shared across the JSS timetable.
        </p>
      </section>

      <AttendanceModule />
      <GradeEntryForm />
    </div>
  );
}
