import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, FilePlus2, RefreshCw, Wallet } from 'lucide-react';
import { db, errorMessage } from '../../lib/supabase.js';

const today = () => new Date().toISOString().slice(0, 10);
const money = (n) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(n || 0));

export default function OperationsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [invoice, setInvoice] = useState({ student_id: '', title: 'School Fees', amount_due: '', due_on: '' });
  const [payment, setPayment] = useState({ student_id: '', amount: '', method: 'Cash', reference: '', paid_on: today() });
  const [announcement, setAnnouncement] = useState({ title: '', body: '', audience_role: '', section_id: '', class_id: '' });

  async function load() {
    setLoading(true); setError('');
    try {
      const [st, cl, se, su, dr, inv, pay, ann] = await Promise.all([
        db().from('students').select('id, admission_no, full_name').eq('status', 'Active').order('full_name'),
        db().from('classes').select('id, name, section_id').eq('is_active', true).order('sort_order'),
        db().from('sections').select('id, name').order('sort_order'),
        db().from('subjects').select('id, name').order('sort_order'),
        db().from('student_results').select('id, term, assessment_name, score, max_score, created_at, students(full_name, admission_no), subjects(name)').eq('is_published', false).order('created_at', { ascending: false }).limit(40),
        db().from('fee_invoices').select('id, title, amount_due, due_on, students(full_name, admission_no)').order('created_at', { ascending: false }).limit(20),
        db().from('fee_payments').select('id, amount, paid_on, method, students(full_name, admission_no)').order('paid_on', { ascending: false }).limit(20),
        db().from('announcements').select('id, title, body, published, audience_role, created_at').order('created_at', { ascending: false }).limit(20),
      ]);
      for (const x of [st, cl, se, su, dr, inv, pay, ann]) if (x.error) throw x.error;
      setStudents(st.data || []); setClasses(cl.data || []); setSections(se.data || []); setSubjects(su.data || []);
      setDrafts(dr.data || []); setInvoices(inv.data || []); setPayments(pay.data || []); setAnnouncements(ann.data || []);
      const firstStudent = st.data?.[0]?.id || '';
      setInvoice((f) => ({ ...f, student_id: f.student_id || firstStudent }));
      setPayment((f) => ({ ...f, student_id: f.student_id || firstStudent }));
    } catch (e) { setError(errorMessage(e, 'Could not load school operations.')); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function publishResult(id) {
    setSaving(true); setError(''); setNotice('');
    try {
      const { error: e } = await db().from('student_results').update({ is_published: true }).eq('id', id);
      if (e) throw e;
      setNotice('Result published. The linked parent/student can now view it.');
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not publish this result.')); }
    finally { setSaving(false); }
  }

  async function createInvoice(e) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const amount = Number(invoice.amount_due);
      if (!invoice.student_id || !invoice.title.trim() || !Number.isFinite(amount) || amount < 0) throw new Error('Select a student and enter a valid invoice amount.');
      const { error: e2 } = await db().from('fee_invoices').insert({
        student_id: invoice.student_id, title: invoice.title.trim(), amount_due: amount, due_on: invoice.due_on || null,
      });
      if (e2) throw e2;
      setNotice('Fee invoice created.');
      setInvoice((f) => ({ ...f, amount_due: '' }));
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not create the invoice.')); }
    finally { setSaving(false); }
  }

  async function recordPayment(e) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const amount = Number(payment.amount);
      if (!payment.student_id || !Number.isFinite(amount) || amount <= 0) throw new Error('Select a student and enter a payment amount greater than zero.');
      const { error: e2 } = await db().from('fee_payments').insert({
        student_id: payment.student_id, amount, method: payment.method, reference: payment.reference.trim() || null, paid_on: payment.paid_on || today(),
      });
      if (e2) throw e2;
      setNotice('Payment recorded.');
      setPayment((f) => ({ ...f, amount: '', reference: '' }));
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not record the payment.')); }
    finally { setSaving(false); }
  }

  async function createAnnouncement(e) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      if (!announcement.title.trim() || !announcement.body.trim()) throw new Error('Enter both a title and message.');
      const { error: e2 } = await db().from('announcements').insert({
        title: announcement.title.trim(), body: announcement.body.trim(),
        audience_role: announcement.audience_role || null,
        section_id: announcement.section_id || null,
        class_id: announcement.class_id || null,
        published: true, published_at: new Date().toISOString(),
      });
      if (e2) throw e2;
      setNotice('Announcement published.');
      setAnnouncement({ title: '', body: '', audience_role: '', section_id: '', class_id: '' });
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not publish the announcement.')); }
    finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-700">Administration</p><h1 className="mt-1 text-2xl font-extrabold text-slate-900">School operations</h1><p className="mt-2 text-sm text-slate-600">Review teacher results, issue fee invoices, record payments and communicate with school users.</p></div>
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold hover:bg-slate-50"><RefreshCw size={15} className={loading?'animate-spin':''}/> Refresh</button>
      </div>
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</div>}
      {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500"><RefreshCw className="mx-auto mb-2 animate-spin"/>Loading school records…</div> : <>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><CheckCircle2 className="text-emerald-700"/><h2 className="text-lg font-extrabold">Results awaiting publication</h2><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">{drafts.length} drafts</span></div>
          {drafts.length ? <div className="mt-3 divide-y divide-slate-100">{drafts.map((r)=><div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="font-bold">{r.students?.full_name || 'Student'} <span className="font-normal text-slate-500">· {r.subjects?.name || 'Subject'}</span></p><p className="text-xs text-slate-500">{r.students?.admission_no} · {r.term} · {r.assessment_name} · {r.score}/{r.max_score}</p></div><button disabled={saving} onClick={()=>publishResult(r.id)} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Publish result</button></div>)}</div> : <p className="mt-3 text-sm text-slate-500">No result drafts are waiting for review.</p>}
        </section>

        <div className="grid gap-5 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2"><FilePlus2 className="text-emerald-700"/><h2 className="text-lg font-extrabold">Issue fee invoice</h2></div>
            <form onSubmit={createInvoice} className="mt-4 space-y-3">
              <Field label="Student"><StudentSelect students={students} value={invoice.student_id} onChange={(v)=>setInvoice(f=>({...f,student_id:v}))}/></Field>
              <Field label="Invoice description"><input required value={invoice.title} onChange={(e)=>setInvoice(f=>({...f,title:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
              <div className="grid gap-3 sm:grid-cols-2"><Field label="Amount (₦)"><input required type="number" min="0" step="0.01" value={invoice.amount_due} onChange={(e)=>setInvoice(f=>({...f,amount_due:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field><Field label="Due date"><input type="date" value={invoice.due_on} onChange={(e)=>setInvoice(f=>({...f,due_on:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field></div>
              <button disabled={saving || !students.length} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Create invoice'}</button>
            </form>
            <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Recent invoices</h3>{invoices.slice(0,6).map(x=><Line key={x.id} left={x.students?.full_name || 'Student'} sub={x.title} right={money(x.amount_due)}/>)}{!invoices.length&&<p className="mt-2 text-sm text-slate-500">No invoices yet.</p>}</div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2"><Wallet className="text-emerald-700"/><h2 className="text-lg font-extrabold">Record fee payment</h2></div>
            <form onSubmit={recordPayment} className="mt-4 space-y-3">
              <Field label="Student"><StudentSelect students={students} value={payment.student_id} onChange={(v)=>setPayment(f=>({...f,student_id:v}))}/></Field>
              <div className="grid gap-3 sm:grid-cols-2"><Field label="Amount received (₦)"><input required type="number" min="0.01" step="0.01" value={payment.amount} onChange={(e)=>setPayment(f=>({...f,amount:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field><Field label="Payment method"><select value={payment.method} onChange={(e)=>setPayment(f=>({...f,method:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option>Cash</option><option>Transfer</option><option>Bank Deposit</option><option>Other</option></select></Field></div>
              <div className="grid gap-3 sm:grid-cols-2"><Field label="Payment date"><input type="date" value={payment.paid_on} onChange={(e)=>setPayment(f=>({...f,paid_on:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field><Field label="Reference (optional)"><input value={payment.reference} onChange={(e)=>setPayment(f=>({...f,reference:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field></div>
              <button disabled={saving || !students.length} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Record payment'}</button>
            </form>
            <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Recent payments</h3>{payments.slice(0,6).map(x=><Line key={x.id} left={x.students?.full_name || 'Student'} sub={x.method || 'Payment'} right={money(x.amount)}/>)}{!payments.length&&<p className="mt-2 text-sm text-slate-500">No payments yet.</p>}</div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><Bell className="text-emerald-700"/><h2 className="text-lg font-extrabold">Publish an announcement</h2></div>
          <form onSubmit={createAnnouncement} className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Title"><input required value={announcement.title} onChange={(e)=>setAnnouncement(f=>({...f,title:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
            <Field label="Audience"><select value={announcement.audience_role} onChange={(e)=>setAnnouncement(f=>({...f,audience_role:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">All signed-in roles</option><option value="teacher">Teachers</option><option value="parent">Parents</option><option value="student">Students</option></select></Field>
            <Field label="Section (optional)"><select value={announcement.section_id} onChange={(e)=>setAnnouncement(f=>({...f,section_id:e.target.value,class_id:''}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">All sections</option>{sections.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
            <Field label="Class (optional)"><select value={announcement.class_id} onChange={(e)=>setAnnouncement(f=>({...f,class_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">All classes in audience</option>{classes.filter(c=>!announcement.section_id||c.section_id===announcement.section_id).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <label className="text-sm font-bold sm:col-span-2">Message<textarea required rows="4" value={announcement.body} onChange={(e)=>setAnnouncement(f=>({...f,body:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"/></label>
            <button disabled={saving} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2">{saving?'Publishing…':'Publish announcement'}</button>
          </form>
          <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Recent announcements</h3>{announcements.map(a=><Line key={a.id} left={a.title} sub={a.audience_role || 'All roles'} right={a.published?'Published':'Draft'}/>)}{!announcements.length&&<p className="mt-2 text-sm text-slate-500">No announcements yet.</p>}</div>
        </section>
      </>}
    </div>
  );
}

function Field({label,children}) { return <label className="block text-sm font-bold">{label}{children}</label>; }
function StudentSelect({students,value,onChange}) { return <select required value={value} onChange={(e)=>onChange(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Select student</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} · {s.admission_no}</option>)}</select>; }
function Line({left,sub,right}) { return <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 text-sm last:border-0"><div className="min-w-0"><p className="truncate font-bold">{left}</p><p className="truncate text-xs text-slate-500">{sub}</p></div><b className="shrink-0">{right}</b></div>; }
