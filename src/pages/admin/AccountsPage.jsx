import { useEffect, useState } from 'react';
import { MailPlus, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { db, errorMessage } from '../../lib/supabase.js';

export default function AccountsPage() {
  const [role, setRole] = useState('teacher');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [staffId, setStaffId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentIds, setStudentIds] = useState([]);
  const [staff, setStaff] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      try {
        const [staffResult, studentResult] = await Promise.all([
          db().from('staff').select('id, staff_id, full_name, designation').eq('designation', 'Teaching').eq('employment_status', 'Active').order('full_name'),
          db().from('students').select('id, admission_no, full_name, class_id').eq('status', 'Active').order('full_name'),
        ]);
        if (staffResult.error) throw staffResult.error;
        if (studentResult.error) throw studentResult.error;
        if (!active) return;
        setStaff(staffResult.data || []);
        setStudents(studentResult.data || []);
        setStaffId(staffResult.data?.[0]?.id || '');
        setStudentId(studentResult.data?.[0]?.id || '');
      } catch (e) {
        if (active) setError(errorMessage(e, 'Could not load staff and student records.'));
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, []);

  function toggleStudent(id) {
    setStudentIds((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  }

  async function submit(e) {
    e.preventDefault(); setSaving(true); setError(''); setSuccess('');
    try {
      const body = { role, full_name: fullName.trim(), email: email.trim(), phone };
      if (role === 'teacher') body.staff_id = staffId;
      if (role === 'student') body.student_id = studentId;
      if (role === 'parent') body.student_ids = studentIds;
      const { data, error: invokeError } = await db().functions.invoke('provision-school-account', { body });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      setSuccess(data?.message || 'Invitation sent successfully.');
      setFullName(''); setEmail(''); setPhone(''); setStudentIds([]);
    } catch (e) {
      setError(errorMessage(e, 'Could not create the account. Check the Edge Function deployment and try again.'));
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-700">Access control</p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">School accounts</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">Invite each teacher, parent or student using an individual account. Each invitation is linked to the correct staff or student record; users cannot choose their own role.</p>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {success && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{success}</div>}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]">
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2"><MailPlus className="text-emerald-700"/><h2 className="text-lg font-extrabold">Invite a school user</h2></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">Account role
              <select value={role} onChange={(e)=>{setRole(e.target.value);setError('');setSuccess('');}} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                <option value="teacher">Teacher</option><option value="parent">Parent / Guardian</option><option value="student">Student</option>
              </select>
            </label>
            <label className="text-sm font-bold">Full name
              <input required value={fullName} onChange={(e)=>setFullName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Full name"/>
            </label>
            <label className="text-sm font-bold">Email address
              <input required type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="name@example.com"/>
            </label>
            <label className="text-sm font-bold">Phone (optional)
              <input value={phone} onChange={(e)=>setPhone(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Phone number"/>
            </label>
          </div>

          {role === 'teacher' && <label className="mt-4 block text-sm font-bold">Link to teaching staff record
            <select required value={staffId} onChange={(e)=>setStaffId(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
              <option value="">Select staff member</option>{staff.map((s)=><option key={s.id} value={s.id}>{s.full_name} · {s.staff_id}</option>)}
            </select>
          </label>}

          {role === 'student' && <label className="mt-4 block text-sm font-bold">Link to student record
            <select required value={studentId} onChange={(e)=>setStudentId(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
              <option value="">Select student</option>{students.map((s)=><option key={s.id} value={s.id}>{s.full_name} · {s.admission_no}</option>)}
            </select>
          </label>}

          {role === 'parent' && <fieldset className="mt-4">
            <legend className="text-sm font-bold">Link this parent to their children (select one or more)</legend>
            <div className="mt-2 max-h-64 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-3">
              {students.map((s)=><label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-slate-50">
                <input type="checkbox" checked={studentIds.includes(s.id)} onChange={()=>toggleStudent(s.id)} className="h-4 w-4 accent-emerald-700"/>
                <span className="min-w-0"><b className="block truncate">{s.full_name}</b><span className="text-xs text-slate-500">{s.admission_no}</span></span>
              </label>)}
              {!students.length && <p className="text-sm text-slate-500">No active students found.</p>}
            </div>
            <p className="mt-1 text-xs text-slate-500">{studentIds.length} student(s) selected.</p>
          </fieldset>}

          <button disabled={saving || loading || (role==='teacher' && !staffId) || (role==='student' && !studentId) || (role==='parent' && !studentIds.length)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? <RefreshCw size={16} className="animate-spin"/> : <MailPlus size={16}/>}
            {saving ? 'Sending invitation…' : 'Send invitation'}
          </button>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <ShieldCheck className="text-emerald-800" size={25}/>
            <h2 className="mt-3 font-extrabold text-emerald-950">Individual accounts</h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-900">Every teacher signs in with their own account. A teacher can only access assigned classes. Parents see only linked children, and students see only their own linked record.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Users className="text-slate-600" size={22}/>
            <h2 className="mt-2 font-extrabold">Available records</h2>
            <div className="mt-3 flex justify-between border-b border-slate-100 py-2 text-sm"><span className="text-slate-500">Active teaching staff</span><b>{staff.length}</b></div>
            <div className="flex justify-between py-2 text-sm"><span className="text-slate-500">Active students</span><b>{students.length}</b></div>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">The secure Supabase Edge Function must be deployed before invitations can be sent. The service-role key stays on Supabase and is never placed in the website.</p>
        </aside>
      </div>
    </div>
  );
}
