import { useEffect, useState } from 'react';
import {
  Bell, BookOpen, CalendarCheck, GraduationCap, KeyRound, LogOut, Megaphone,
  RefreshCw, Save, UserCheck, Utensils, Wallet,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { db, errorMessage } from '../lib/supabase.js';
import {
  getMealSubscriptions, getNotifications, markNotificationRead,
  requestActivationCode, setMealSubscription,
} from '../services/lifecycle.js';

const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate())].join('-');
};
const money = (n) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(n || 0));
const dateLabel = (value) => value ? new Date(value + (value.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function RolePortalPage() {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [familyData, setFamilyData] = useState({ attendance: [], results: [], invoices: [], payments: [] });
  const [paymentInstruction, setPaymentInstruction] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [meals, setMeals] = useState({});
  const [linkCode, setLinkCode] = useState('');
  const [linking, setLinking] = useState(false);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [roster, setRoster] = useState([]);
  const [marks, setMarks] = useState({});
  const [attendanceDay, setAttendanceDay] = useState(today());
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [resultForm, setResultForm] = useState({ student_id: '', subject_id: '', term: 'First Term', assessment_name: 'Continuous Assessment', score: '', max_score: '100' });
  const [saving, setSaving] = useState(false);

  const isTeacher = role === 'teacher';
  const isParent = role === 'parent';
  const currentStudent = students.find((s) => s.id === selectedStudent);
  const unread = notifications.filter((n) => !n.read_at).length;
  const totalInvoiced = familyData.invoices.reduce((sum, x) => sum + Number(x.amount_due || 0), 0);
  const totalPaid = familyData.payments.reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const balance = totalInvoiced - totalPaid;

  async function loadNotifications() {
    try { setNotifications(await getNotifications()); } catch { /* non-blocking */ }
  }

  async function loadAnnouncements() {
    const { data, error: e } = await db().from('announcements')
      .select('id, title, body, published_at, created_at')
      .eq('published', true).order('published_at', { ascending: false }).limit(8);
    if (e) throw e;
    setAnnouncements(data || []);
  }

  async function loadStudents() {
    const { data, error: e } = await db().rpc('my_linked_students');
    if (e) throw e;
    setStudents(data || []);
    setSelectedStudent((prev) => (data || []).some((s) => s.id === prev) ? prev : (data?.[0]?.id || ''));
    if (isParent) {
      try {
        const rows = await getMealSubscriptions((data || []).map((s) => s.id));
        setMeals(Object.fromEntries(rows.map((r) => [r.student_id, Boolean(r.opted_in)])));
        try {
          const { data: bank, error: bankError } = await db().from('school_payment_instructions')
            .select('bank_name, account_number, confirmed_account_name')
            .eq('is_active', true).eq('is_verified', true).not('confirmed_account_name', 'is', null)
            .order('created_at', { ascending: false }).limit(1).maybeSingle();
          if (bankError) throw bankError;
          setPaymentInstruction(bank || null);
        } catch { setPaymentInstruction(null); }
      } catch { /* non-blocking */ }
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      setBusy(true); setError('');
      try {
        await Promise.all([loadAnnouncements(), loadNotifications()]);
        if (isTeacher) {
          const [{ data: assigned, error: classError }, { data: subjectRows, error: subjectError }] = await Promise.all([
            db().rpc('my_teacher_classes'),
            db().from('subjects').select('id, name').order('sort_order'),
          ]);
          if (classError) throw classError;
          if (subjectError) throw subjectError;
          if (!active) return;
          setClasses(assigned || []);
          setSelectedClass(assigned?.[0]?.class_id || '');
          setSubjects(subjectRows || []);
        } else {
          await loadStudents();
        }
      } catch (e) {
        if (active) setError(errorMessage(e, 'Could not load your portal information.'));
      } finally {
        if (active) setBusy(false);
      }
    }
    load();
    return () => { active = false; };
  }, [isTeacher, isParent, user?.id]);

  useEffect(() => {
    if (!isTeacher || !selectedClass) { setRoster([]); setMarks({}); setAttendanceHistory([]); setTimetable([]); return; }
    let active = true;
    async function loadClass() {
      setError('');
      try {
        const [{ data: studentsInClass, error: rosterError }, { data: dayRows, error: attendanceError },
               { data: historyRows }, { data: timetableRows }] = await Promise.all([
          db().rpc('teacher_class_roster', { p_class_id: selectedClass }),
          db().from('attendance').select('student_id, status').eq('class_id', selectedClass).eq('day', attendanceDay),
          db().from('attendance').select('day, status').eq('class_id', selectedClass).order('day', { ascending: false }).limit(120),
          db().from('timetable_entries').select('day_of_week, period, label').eq('class_id', selectedClass).order('day_of_week').order('period'),
        ]);
        if (rosterError) throw rosterError;
        if (attendanceError) throw attendanceError;
        if (!active) return;
        setRoster(studentsInClass || []);
        setAttendanceHistory(historyRows || []);
        setTimetable(timetableRows || []);
        const next = {};
        (dayRows || []).forEach((row) => { next[row.student_id] = row.status; });
        (studentsInClass || []).forEach((student) => { if (!next[student.id]) next[student.id] = 'Present'; });
        setMarks(next);
        setResultForm((f) => ({ ...f, student_id: studentsInClass?.[0]?.id || '' }));
      } catch (e) {
        if (active) setError(errorMessage(e, 'Could not load this class.'));
      }
    }
    loadClass();
    return () => { active = false; };
  }, [isTeacher, selectedClass, attendanceDay]);

  useEffect(() => {
    if (isTeacher || !selectedStudent) { setFamilyData({ attendance: [], results: [], invoices: [], payments: [] }); return; }
    let active = true;
    async function loadStudent() {
      setError('');
      try {
        const [a, r, i, p] = await Promise.all([
          db().from('attendance').select('day, status').eq('student_id', selectedStudent).order('day', { ascending: false }).limit(20),
          db().from('student_results').select('id, term, assessment_name, score, max_score, is_published, created_at, subjects(name)').eq('student_id', selectedStudent).eq('is_published', true).order('created_at', { ascending: false }),
          db().from('fee_invoices').select('id, title, amount_due, due_on, status').eq('student_id', selectedStudent).order('created_at', { ascending: false }),
          db().from('fee_payments').select('id, amount, paid_on, method, reference, receipt_no, invoice_id, verified').eq('student_id', selectedStudent).eq('verified', true).order('paid_on', { ascending: false }),
        ]);
        for (const result of [a, r, i, p]) if (result.error) throw result.error;
        if (!active) return;
        setFamilyData({ attendance: a.data || [], results: r.data || [], invoices: i.data || [], payments: p.data || [] });
      } catch (e) {
        if (active) setError(errorMessage(e, 'Could not load the selected student records.'));
      }
    }
    loadStudent();
    return () => { active = false; };
  }, [isTeacher, selectedStudent]);

  async function saveAttendance() {
    setSaving(true); setError(''); setNotice('');
    try {
      const rows = Object.entries(marks).map(([student_id, status]) => ({
        student_id, class_id: selectedClass, day: attendanceDay, status,
      }));
      const { error: e } = await db().from('attendance').upsert(rows, { onConflict: 'student_id,day' });
      if (e) throw e;
      setNotice('Attendance saved successfully.');
    } catch (e) {
      setError(errorMessage(e, 'Attendance could not be saved.'));
    } finally { setSaving(false); }
  }

  async function submitResult(e) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const score = Number(resultForm.score), max = Number(resultForm.max_score);
      if (!resultForm.student_id || !resultForm.subject_id || !resultForm.assessment_name.trim() || !Number.isFinite(score) || !Number.isFinite(max) || max <= 0 || score < 0 || score > max) {
        throw new Error('Enter a valid student, subject and score. Score cannot exceed the maximum.');
      }
      const { error: e2 } = await db().from('student_results').insert({
        student_id: resultForm.student_id, class_id: selectedClass, subject_id: resultForm.subject_id,
        term: resultForm.term, assessment_name: resultForm.assessment_name.trim(),
        score, max_score: max, teacher_profile_id: user.id,
      });
      if (e2) throw e2;
      setResultForm((f) => ({ ...f, score: '' }));
      setNotice('Result saved as a draft. It will not appear to families until the school publishes it.');
    } catch (e) {
      setError(errorMessage(e, 'Could not save this result.'));
    } finally { setSaving(false); }
  }

  async function handleReadNotification(id) {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
    } catch (e) { setError(errorMessage(e)); }
  }

  async function handleMealChoice(studentId, optedIn) {
    setError(''); setNotice('');
    try {
      await setMealSubscription(studentId, optedIn);
      setMeals((prev) => ({ ...prev, [studentId]: optedIn }));
      setNotice(optedIn ? 'Meal plan selected.' : 'Food from home recorded. No meal charge applies.');
    } catch (e) { setError(errorMessage(e, 'Could not update your meal choice.')); }
  }

  async function handleLinkChild(e) {
    e.preventDefault(); setLinking(true); setError(''); setNotice('');
    try {
      const data = await requestActivationCode({ code: linkCode });
      setNotice(data?.message || 'Child linked.');
      setLinkCode('');
      await Promise.all([loadStudents(), loadNotifications()]);
    } catch (err) { setError(errorMessage(err, 'Could not link this child.')); }
    finally { setLinking(false); }
  }

  async function logout() {
    await signOut();
    navigate('/login', { replace: true });
  }

  const roleTitle = isTeacher ? 'Teacher Portal' : isParent ? 'Parent Portal' : 'Student Portal';
  const attendanceDays = [...new Set(attendanceHistory.map((r) => r.day))].slice(0, 14);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Al-Ilmu Wat-Taqwa Islamic Foundation</p>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">{roleTitle}</h1>
            <p className="mt-0.5 truncate text-sm text-slate-500">{user?.name} · {user?.email}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="relative inline-flex items-center text-slate-600" title={`${unread} unread notifications`}>
              <Bell size={20} aria-hidden="true" />
              {unread > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
            </span>
            <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold hover:bg-slate-50"><LogOut size={16}/> Sign out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
        {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</div>}
        {busy ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500"><RefreshCw className="mx-auto mb-2 animate-spin" size={22}/>Loading your records…</div>
        ) : isTeacher ? (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <Summary icon={<BookOpen/>} label="Assigned classes" value={classes.length}/>
              <Summary icon={<GraduationCap/>} label="Students in selected class" value={roster.length}/>
              <Summary icon={<CalendarCheck/>} label="Attendance date" value={dateLabel(attendanceDay)}/>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <label className="min-w-[220px] flex-1 text-sm font-bold">Assigned class
                  <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                    {classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.section_name} — {c.class_name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-bold">Attendance date
                  <input type="date" value={attendanceDay} onChange={(e) => setAttendanceDay(e.target.value)} className="mt-1.5 block rounded-lg border border-slate-300 px-3 py-2"/>
                </label>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold">Daily attendance</h2>
                <button disabled={!roster.length || saving} onClick={saveAttendance} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Save size={16}/>{saving ? 'Saving…' : 'Save attendance'}</button>
              </div>
              {roster.length ? <div className="mt-3 divide-y divide-slate-100">
                {roster.map((s) => <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div><p className="font-bold">{s.full_name}</p><p className="text-xs text-slate-500">{s.student_code || s.admission_no || 'Internal ID pending'} · {s.gender}</p></div>
                  <div className="flex gap-1.5">
                    {['Present','Absent','Late'].map((status) => <button key={status} onClick={() => setMarks((m) => ({...m,[s.id]:status}))} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${marks[s.id]===status ? status==='Present'?'bg-emerald-700 text-white':status==='Absent'?'bg-rose-600 text-white':'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-600'}`}>{status}</button>)}
                  </div>
                </div>)}
              </div> : <p className="mt-5 text-sm text-slate-500">No active students are assigned to this class yet.</p>}
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-extrabold">Enter assessment result</h2>
              <p className="mt-1 text-sm text-slate-500">Results are saved as drafts. Only published results are visible to parents and students.</p>
              <form onSubmit={submitResult} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Student"><select required value={resultForm.student_id} onChange={(e)=>setResultForm(f=>({...f,student_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Select student</option>{roster.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</select></Field>
                <Field label="Subject"><select required value={resultForm.subject_id} onChange={(e)=>setResultForm(f=>({...f,subject_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Select subject</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
                <Field label="Term"><select value={resultForm.term} onChange={(e)=>setResultForm(f=>({...f,term:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option>First Term</option><option>Second Term</option><option>Third Term</option></select></Field>
                <Field label="Assessment"><input required value={resultForm.assessment_name} onChange={(e)=>setResultForm(f=>({...f,assessment_name:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
                <Field label="Score"><input required type="number" min="0" step="0.01" value={resultForm.score} onChange={(e)=>setResultForm(f=>({...f,score:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
                <Field label="Maximum score"><input required type="number" min="1" step="0.01" value={resultForm.max_score} onChange={(e)=>setResultForm(f=>({...f,max_score:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
                <button disabled={saving || !roster.length} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2 lg:col-span-3">{saving ? 'Saving…' : 'Save result draft'}</button>
              </form>
            </section>
            <div className="grid gap-5 lg:grid-cols-2">
              <Panel title="Attendance history" icon={<CalendarCheck/>}>
                {attendanceDays.length ? attendanceDays.map((day) => {
                  const rows = attendanceHistory.filter((r) => r.day === day);
                  const present = rows.filter((r) => r.status === 'Present').length;
                  return <Row key={day} left={dateLabel(day)} right={`${present} present / ${rows.length} recorded`}/>;
                }) : <Empty>No attendance history recorded for this class yet.</Empty>}
              </Panel>
              <Panel title="Class timetable" icon={<BookOpen/>}>
                {timetable.length ? timetable.map((r, i) => <Row key={i} left={`${DAY_NAMES[r.day_of_week]} · Period ${r.period}`} right={r.label}/>)
                  : <Empty>No timetable entries have been published by the school office yet.</Empty>}
              </Panel>
            </div>
          </>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <label className="block max-w-xl text-sm font-bold">{isParent ? 'Select your child' : 'My academic record'}
                {isParent && <select value={selectedStudent} onChange={(e)=>setSelectedStudent(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">{students.map(s=><option key={s.id} value={s.id}>{s.full_name} ({s.student_code || s.admission_no})</option>)}</select>}
              </label>
              {currentStudent ? <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <Summary icon={<GraduationCap/>} label="Student" value={currentStudent.full_name}/>
                <Summary icon={<UserCheck/>} label="Internal student ID" value={currentStudent.student_code || 'Pending'}/>
                <Summary icon={<Wallet/>} label="Billed less payments" value={money(balance)}/>
              </div> : <p className="mt-3 text-sm text-slate-500">No student account has been linked to this login yet. Contact the school administrator.</p>}
            </section>
            {currentStudent && <div className="grid gap-5 lg:grid-cols-2">
              <Panel title="Attendance" icon={<CalendarCheck/>}>
                {familyData.attendance.length ? familyData.attendance.map((a)=><Row key={a.day} left={dateLabel(a.day)} right={a.status}/>) : <Empty>No attendance records are available yet.</Empty>}
              </Panel>
              <Panel title="Published results" icon={<GraduationCap/>}>
                {familyData.results.length ? familyData.results.map((r)=><Row key={r.id} left={<><b>{r.subjects?.name || 'Subject'}</b><span className="block text-xs text-slate-500">{r.term} · {r.assessment_name}</span></>} right={`${r.score} / ${r.max_score}`}/>) : <Empty>No results have been published yet.</Empty>}
              </Panel>
              <Panel title="School fees and receipts" icon={<Wallet/>}>
                <div className="mb-3 rounded-xl bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-500">Total billed</p><p className="text-xl font-extrabold">{money(totalInvoiced)}</p><p className="mt-1 text-xs font-semibold text-slate-500">Verified payments: {money(totalPaid)}</p><p className="mt-2 text-xs text-slate-500">Online payment is not connected. Payments are verified and recorded by the school office.</p></div>
                {familyData.invoices.length ? familyData.invoices.map((x)=><Row key={x.id} left={<>{x.title}<span className="block text-xs text-slate-500">Due {dateLabel(x.due_on)} · {x.status || 'issued'}</span></>} right={money(x.amount_due)}/>) : <Empty>No fee invoices have been issued.</Empty>}
              </Panel>
              <Panel title="Verified payment history" icon={<Wallet/>}>
                {familyData.payments.length ? familyData.payments.map((x)=><Row key={x.id} left={<>{dateLabel(x.paid_on)}<span className="block text-xs text-slate-500">{x.receipt_no ? `Receipt ${x.receipt_no}` : 'Receipt pending'} · {x.method || 'Payment'} {x.reference ? '· '+x.reference : ''}</span></>} right={money(x.amount)}/>) : <Empty>No payments have been recorded.</Empty>}
              </Panel>
              {isParent && <Panel title="School bank transfer details" icon={<Wallet/>}>
                {paymentInstruction ? <>
                  <p className="text-sm font-semibold text-slate-700">{paymentInstruction.bank_name}</p>
                  <Row left="Account number" right={paymentInstruction.account_number}/>
                  <Row left="Account name" right={paymentInstruction.confirmed_account_name}/>
                  <p className="mt-2 text-xs text-slate-500">After making a transfer, keep your bank receipt and contact the school office. A transfer is not treated as verified until the school records and confirms it.</p>
                </> : <Empty>The school has not yet confirmed the bank account name printed differently in the 2026/2027 fee document. Please obtain verified payment instructions from the school office before transferring money.</Empty>}
              </Panel>}
              {isParent && (
                <Panel title="Feeding choice" icon={<Utensils/>}>
                  <p className="mb-3 text-sm text-slate-600">Two cooked meals are prepared daily. The plan is optional; food from home is always accepted. No menus or prices are published until confirmed by the school.</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleMealChoice(currentStudent.id, true)} className={`rounded-lg px-3.5 py-2 text-sm font-bold ${meals[currentStudent.id] ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`}>School meal plan</button>
                    <button type="button" onClick={() => handleMealChoice(currentStudent.id, false)} className={`rounded-lg px-3.5 py-2 text-sm font-bold ${!meals[currentStudent.id] ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>Food from home</button>
                  </div>
                </Panel>
              )}
            </div>}
            {isParent && (
              <Panel title="Add another child" icon={<KeyRound/>}>
                <p className="mb-3 text-sm text-slate-600">Enter a private activation code issued by the school for another child. One parent account holds all your children.</p>
                <form onSubmit={handleLinkChild} className="flex flex-wrap gap-2">
                  <input required value={linkCode} onChange={(e) => setLinkCode(e.target.value.toUpperCase())} placeholder="AIW-XXXX-XXXX-XXXX" className="min-w-[240px] flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase tracking-wider" />
                  <button disabled={linking} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{linking ? 'Linking…' : 'Link child'}</button>
                </form>
              </Panel>
            )}
            <Panel title="Account" icon={<UserCheck/>}>
              <Row left={<><b>{user?.name}</b><span className="block text-xs text-slate-500">{user?.email}</span></>} right={user?.roleLabel || role}/>
            </Panel>
          </>
        )}
        <Panel title="Notifications" icon={<Bell/>}>
          {notifications.length ? notifications.map((n) => (
            <article key={n.id} className={`flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 py-3 last:border-0 ${n.read_at ? 'text-slate-600' : 'font-semibold text-slate-900'}`}>
              <div className="min-w-0"><h3 className="text-sm">{n.title}</h3><p className="mt-1 whitespace-pre-wrap text-xs text-slate-500">{n.body}</p><p className="mt-1 text-[11px] text-slate-400">{dateLabel(n.created_at)} · In-app only</p></div>
              {!n.read_at && <button type="button" onClick={() => handleReadNotification(n.id)} className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-slate-50">Mark read</button>}
            </article>
          )) : <Empty>No notifications yet. Messages are delivered in this portal only.</Empty>}
        </Panel>
        <Panel title="School announcements" icon={<Megaphone/>}>
          {announcements.length ? announcements.map((a)=><article key={a.id} className="border-b border-slate-100 py-3 last:border-0"><h3 className="font-bold">{a.title}</h3><p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{a.body}</p><p className="mt-2 text-xs text-slate-400">{dateLabel(a.published_at || a.created_at)}</p></article>) : <Empty>No announcements have been published.</Empty>}
        </Panel>
      </main>
    </div>
  );
}

function Summary({ icon, label, value }) {
  return <div className="rounded-xl bg-slate-50 p-4"><div className="flex items-center gap-2 text-emerald-700">{icon}<span className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span></div><p className="mt-2 break-words text-lg font-extrabold">{value}</p></div>;
}
function Panel({ title, icon, children }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="flex items-center gap-2 text-lg font-extrabold">{icon}<span>{title}</span></h2><div className="mt-3">{children}</div></section>;
}
function Row({ left, right }) {
  return <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 text-sm last:border-0"><div className="min-w-0">{left}</div><span className="shrink-0 font-bold">{right}</span></div>;
}
function Empty({ children }) { return <p className="py-3 text-sm text-slate-500">{children}</p>; }
function Field({ label, children }) { return <label className="block text-sm font-bold">{label}{children}</label>; }
