import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, FilePlus2, RefreshCw, Utensils, Wallet } from 'lucide-react';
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
  const [feeStructures, setFeeStructures] = useState([]);
  const [officialFeeSchedules, setOfficialFeeSchedules] = useState([]);
  const [paymentInstructions, setPaymentInstructions] = useState([]);
  const [officialFeeItems, setOfficialFeeItems] = useState([]);
  const [invoiceSelectedItemCodes, setInvoiceSelectedItemCodes] = useState([]);
  const [feeCatalogAvailable, setFeeCatalogAvailable] = useState(false);
  const [confirmedAccountName, setConfirmedAccountName] = useState('');
  const [meals, setMeals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [invoice, setInvoice] = useState({ student_id: '', title: 'School Fees', amount_due: '', due_on: '', fee_structure_id: '', school_fee_schedule_id: '', term_code: 'first' });
  const [payment, setPayment] = useState({ student_id: '', amount: '', method: 'Cash', reference: '', paid_on: today(), invoice_id: '', verified: false });
  const [feeStructure, setFeeStructure] = useState({ title: '', amount: '', class_id: '', session_id: '' });
  const [notificationForm, setNotificationForm] = useState({ title: '', body: '', audience_role: 'parent', category: 'announcement' });
  const [sessions, setSessions] = useState([]);
  const [announcement, setAnnouncement] = useState({ title: '', body: '', audience_role: '', section_id: '', class_id: '' });

  async function load() {
    setLoading(true); setError('');
    try {
      const [st, cl, se, su, dr, inv, pay, ann, fs, ml, nt, sn] = await Promise.all([
        db().from('students').select('*').eq('status', 'Active').order('full_name'),
        db().from('classes').select('id, name, section_id').eq('is_active', true).order('sort_order'),
        db().from('sections').select('id, name').order('sort_order'),
        db().from('subjects').select('id, name').order('sort_order'),
        db().from('student_results').select('id, term, assessment_name, score, max_score, created_at, students(full_name, admission_no), subjects(name)').eq('is_published', false).order('created_at', { ascending: false }).limit(40),
        db().from('fee_invoices').select('id, title, amount_due, due_on, status, fee_structure_id, students(full_name, admission_no)').order('created_at', { ascending: false }).limit(20),
        db().from('fee_payments').select('id, amount, paid_on, method, reference, receipt_no, invoice_id, verified, students(full_name, admission_no)').order('paid_on', { ascending: false }).limit(20),
        db().from('announcements').select('id, title, body, published, audience_role, created_at').order('created_at', { ascending: false }).limit(20),
        db().from('fee_structures').select('id, title, amount, class_id, is_active').order('created_at', { ascending: false }),
        db().from('meal_subscriptions').select('id, student_id, opted_in, students(full_name, admission_no)').order('created_at', { ascending: false }),
        db().from('notifications').select('id, title, body, audience_role, created_at').order('created_at', { ascending: false }).limit(15),
        db().from('academic_sessions').select('id, name').order('starts_on', { ascending: false }),
      ]);
      for (const x of [st, cl, se, su, dr, inv, pay, ann, fs, ml, nt, sn]) if (x.error) throw x.error;
      setStudents(st.data || []); setClasses(cl.data || []); setSections(se.data || []); setSubjects(su.data || []);
      setDrafts(dr.data || []); setInvoices(inv.data || []); setPayments(pay.data || []); setAnnouncements(ann.data || []);
      setFeeStructures(fs.data || []); setMeals(ml.data || []); setNotifications(nt.data || []); setSessions(sn.data || []);
      // The official catalogue is an additive migration. Keep the rest of the
      // operations screen usable until that migration is deployed remotely.
      try {
        const [catalog, bank] = await Promise.all([
          db().from('school_fee_schedules').select('id, session_id, track_code, student_type, level_code, term_code, printed_total, printed_total_with_feeding, printed_total_without_feeding, calculated_total, requires_confirmation, confirmation_note, confirmed_at').eq('is_active', true).order('track_code').order('level_code').order('term_code'),
          db().from('school_payment_instructions').select('id, bank_name, account_number, account_name_printed_page_1, account_name_printed_pages_2_4, confirmed_account_name, is_verified').eq('is_active', true),
        ]);
        if (catalog.error) throw catalog.error;
        if (bank.error) throw bank.error;
        setOfficialFeeSchedules(catalog.data || []);
        setPaymentInstructions(bank.data || []);
        setFeeCatalogAvailable(true);
      } catch {
        setFeeCatalogAvailable(false);
        setOfficialFeeSchedules([]);
        setPaymentInstructions([]);
      }
      const firstStudent = st.data?.[0]?.id || '';
      setInvoice((f) => ({ ...f, student_id: f.student_id || firstStudent }));
      setPayment((f) => ({ ...f, student_id: f.student_id || firstStudent }));
    } catch (e) { setError(errorMessage(e, 'Could not load school operations.')); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  const invoiceStudent = students.find((s) => s.id === invoice.student_id);
  const invoiceScheduleTerm = invoiceStudent?.fee_student_type === 'new_intake' ? 'admission' : invoice.term_code;
  const availableOfficialSchedules = officialFeeSchedules.filter((f) =>
    f.track_code === invoiceStudent?.fee_track_code &&
    f.level_code === invoiceStudent?.fee_level_code &&
    f.student_type === invoiceStudent?.fee_student_type &&
    f.term_code === invoiceScheduleTerm &&
    !f.requires_confirmation
  );
  const selectedOfficialSchedule = officialFeeSchedules.find((f) => f.id === invoice.school_fee_schedule_id);

  async function selectOfficialSchedule(id) {
    const schedule = availableOfficialSchedules.find((f) => f.id === id);
    if (!schedule) {
      setOfficialFeeItems([]);
      setInvoiceSelectedItemCodes([]);
      setInvoice((f) => ({ ...f, school_fee_schedule_id: '', amount_due: '', title: 'School Fees' }));
      return;
    }
    setSaving(true); setError('');
    try {
      const { data: items, error: itemsError } = await db().from('school_fee_schedule_items')
        .select('item_code, item_label, amount, is_optional, is_selected_by_default, sort_order')
        .eq('schedule_id', id).order('sort_order');
      if (itemsError) throw itemsError;
      const rows = items || [];
      const selectedCodes = rows.filter((item) => !item.is_optional || item.is_selected_by_default).map((item) => item.item_code);
      const amount = rows.length
        ? rows.filter((item) => selectedCodes.includes(item.item_code)).reduce((sum, item) => sum + Number(item.amount || 0), 0)
        : Number(schedule.printed_total || 0);
      setOfficialFeeItems(rows);
      setInvoiceSelectedItemCodes(selectedCodes);
      setInvoice((f) => ({
        ...f,
        school_fee_schedule_id: id,
        amount_due: String(amount),
        title: `2026/2027 ${schedule.track_code.replaceAll('_', ' ')} ${schedule.term_code} fees`,
      }));
    } catch (e) {
      setError(errorMessage(e, 'Could not load the official fee itemisation.'));
    } finally { setSaving(false); }
  }

  function toggleOfficialFeeItem(item, checked) {
    const next = checked
      ? [...invoiceSelectedItemCodes, item.item_code]
      : invoiceSelectedItemCodes.filter((code) => code !== item.item_code);
    setInvoiceSelectedItemCodes(next);
    const amount = officialFeeItems.filter((row) => next.includes(row.item_code))
      .reduce((sum, row) => sum + Number(row.amount || 0), 0);
    setInvoice((f) => ({ ...f, amount_due: String(amount) }));
  }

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
      if (invoice.school_fee_schedule_id && selectedOfficialSchedule?.requires_confirmation) throw new Error('This fee total requires management confirmation before invoicing.');
      const invoicePayload = {
        student_id: invoice.student_id, title: invoice.title.trim(), amount_due: amount, due_on: invoice.due_on || null,
        fee_structure_id: invoice.fee_structure_id || null,
        session_id: selectedOfficialSchedule?.session_id || null,
      };
      if (invoice.school_fee_schedule_id) invoicePayload.school_fee_schedule_id = invoice.school_fee_schedule_id;
      const { error: e2 } = await db().from('fee_invoices').insert(invoicePayload);
      if (e2) throw e2;
      setNotice('Fee invoice created. Online payment is not connected; payments are verified at the school office.');
      setInvoice((f) => ({ ...f, amount_due: '', school_fee_schedule_id: '' }));
      setOfficialFeeItems([]);
      setInvoiceSelectedItemCodes([]);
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
        student_id: payment.student_id, amount, method: payment.method, reference: payment.reference.trim() || null,
        paid_on: payment.paid_on || today(), invoice_id: payment.invoice_id || null, verified: payment.verified,
        verified_by: payment.verified ? (await db().auth.getUser()).data?.user?.id : null,
      });
      if (e2) throw e2;
      if (payment.invoice_id && payment.verified) {
        const target = invoices.find((i) => i.id === payment.invoice_id);
        if (target) {
          const { data: priorRows, error: priorError } = await db().from('fee_payments')
            .select('amount').eq('invoice_id', payment.invoice_id).eq('verified', true);
          if (priorError) throw priorError;
          const alreadyPaid = (priorRows || []).reduce((sum, row) => sum + Number(row.amount || 0), 0);
          const totalPaidForInvoice = alreadyPaid; // The new payment was inserted immediately above.
          const paidForInvoice = totalPaidForInvoice >= Number(target.amount_due || 0);
          const actor = (await db().auth.getUser()).data?.user?.id;
          const { error: invoiceError } = await db().from('fee_invoices').update({
            status: paidForInvoice ? 'paid' : 'part_paid',
            verified_by: actor,
            verified_at: new Date().toISOString(),
          }).eq('id', payment.invoice_id);
          if (invoiceError) throw invoiceError;
        }
      }
      setNotice(payment.verified ? 'Payment verified and recorded with a receipt number.' : 'Payment recorded as unverified — portal access remains locked.');
      setPayment((f) => ({ ...f, amount: '', reference: '', invoice_id: '' }));
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not record the payment.')); }
    finally { setSaving(false); }
  }

  async function createFeeStructure(e) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const amount = Number(feeStructure.amount);
      if (!feeStructure.title.trim() || !Number.isFinite(amount) || amount < 0) {
        throw new Error('Enter a fee structure title and a valid amount.');
      }
      const { error: e2 } = await db().from('fee_structures').insert({
        title: feeStructure.title.trim(), amount,
        class_id: feeStructure.class_id || null, session_id: feeStructure.session_id || null,
      });
      if (e2) throw e2;
      setNotice('Fee structure saved.');
      setFeeStructure({ title: '', amount: '', class_id: '', session_id: '' });
      await load();
    } catch (err) { setError(errorMessage(err, 'Could not save the fee structure.')); }
    finally { setSaving(false); }
  }

  async function confirmOfficialFee(id) {
    setSaving(true); setError(''); setNotice('');
    try {
      const actor = (await db().auth.getUser()).data?.user?.id;
      const { error: e } = await db().from('school_fee_schedules')
        .update({ requires_confirmation: false, confirmed_by: actor, confirmed_at: new Date().toISOString() })
        .eq('id', id);
      if (e) throw e;
      setNotice('This printed fee total has been confirmed by administration. Its source discrepancy remains documented.');
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not confirm this fee total.')); }
    finally { setSaving(false); }
  }

  async function confirmBankDetails(e, instructionId) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const accountName = confirmedAccountName.trim();
      if (!accountName) throw new Error('Enter the exact bank-registered account name after checking with the bank or school management.');
      const actor = (await db().auth.getUser()).data?.user?.id;
      const { error: e2 } = await db().from('school_payment_instructions').update({
        confirmed_account_name: accountName, is_verified: true,
        confirmed_by: actor, confirmed_at: new Date().toISOString(),
      }).eq('id', instructionId);
      if (e2) throw e2;
      setNotice('Bank payment instruction marked verified. Confirm that the account name was checked against the bank record.');
      setConfirmedAccountName('');
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not verify bank details.')); }
    finally { setSaving(false); }
  }

  async function createNotification(e) {
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      if (!notificationForm.title.trim() || !notificationForm.body.trim()) throw new Error('Enter a title and message.');
      const { error: e2 } = await db().from('notifications').insert({
        title: notificationForm.title.trim(), body: notificationForm.body.trim(),
        audience_role: notificationForm.audience_role, category: notificationForm.category,
      });
      if (e2) throw e2;
      setNotice('In-app notification created. No email, SMS or WhatsApp message was sent.');
      setNotificationForm({ title: '', body: '', audience_role: 'parent', category: 'announcement' });
      await load();
    } catch (err) { setError(errorMessage(err, 'Could not create the notification.')); }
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
              <Field label="Student"><StudentSelect students={students} value={invoice.student_id} onChange={(v)=>{setInvoice(f=>({...f,student_id:v,school_fee_schedule_id:'',amount_due:'',title:'School Fees'}));setOfficialFeeItems([]);setInvoiceSelectedItemCodes([]);}}/></Field>
              {invoiceStudent?.fee_student_type === 'returning' && <Field label="Term"><select value={invoice.term_code} onChange={(e)=>{setInvoice(f=>({...f,term_code:e.target.value,school_fee_schedule_id:'',amount_due:''}));setOfficialFeeItems([]);setInvoiceSelectedItemCodes([]);}} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="first">First term</option><option value="second">Second term</option><option value="third">Third term</option></select></Field>}
              <Field label="Official 2026/2027 fee schedule">
                <select value={invoice.school_fee_schedule_id} onChange={(e)=>selectOfficialSchedule(e.target.value)} disabled={!invoiceStudent?.fee_track_code || !invoiceStudent?.fee_level_code || !invoiceStudent?.fee_student_type} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm">
                  <option value="">Choose approved official schedule (or custom invoice)</option>
                  {availableOfficialSchedules.map((f)=><option key={f.id} value={f.id}>{f.term_code} · source total {money(f.printed_total)}</option>)}
                </select>
                {!invoiceStudent?.fee_track_code || !invoiceStudent?.fee_level_code || !invoiceStudent?.fee_student_type ? <p className="mt-1 text-xs text-amber-700">Assign this student's fee programme, fee level and intake category in the student record first.</p> : !availableOfficialSchedules.length ? <p className="mt-1 text-xs text-amber-700">No confirmed schedule matches this student's billing profile and selected term. Check the fee catalogue or use a custom invoice.</p> : null}
              </Field>
              {officialFeeItems.length > 0 && <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Invoice items — optional items are not selected automatically</p>
                <div className="mt-2 divide-y divide-slate-100">
                  {officialFeeItems.map((item)=><label key={item.item_code} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="flex items-center gap-2"><input type="checkbox" checked={invoiceSelectedItemCodes.includes(item.item_code)} disabled={!item.is_optional} onChange={(e)=>toggleOfficialFeeItem(item,e.target.checked)}/><span>{item.item_label}{item.is_optional ? ' (optional)' : ''}</span></span>
                    <strong>{money(item.amount)}</strong>
                  </label>)}
                </div>
                <p className="mt-2 text-xs text-slate-500">Optional feeding, sportswear and learning materials are added only when selected. The source document's printed total may therefore be higher than this invoice.</p>
              </div>}
              <Field label="Invoice description"><input required value={invoice.title} onChange={(e)=>setInvoice(f=>({...f,title:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
              <Field label="Fee structure (optional)"><select value={invoice.fee_structure_id} onChange={(e)=>setInvoice(f=>({...f,fee_structure_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Custom invoice</option>{feeStructures.map(f=><option key={f.id} value={f.id}>{f.title} · {money(f.amount)}</option>)}</select></Field>
              <div className="grid gap-3 sm:grid-cols-2"><Field label="Amount (₦)"><input required type="number" min="0" step="0.01" readOnly={Boolean(invoice.school_fee_schedule_id)} value={invoice.amount_due} onChange={(e)=>setInvoice(f=>({...f,amount_due:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field><Field label="Due date"><input type="date" value={invoice.due_on} onChange={(e)=>setInvoice(f=>({...f,due_on:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field></div>
              <button disabled={saving || !students.length} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Create invoice'}</button>
            </form>
            <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Recent invoices</h3>{invoices.slice(0,6).map(x=><Line key={x.id} left={x.students?.full_name || 'Student'} sub={`${x.title} · ${x.status || 'issued'}`} right={money(x.amount_due)}/>)}{!invoices.length&&<p className="mt-2 text-sm text-slate-500">No invoices yet.</p>}</div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2"><Wallet className="text-emerald-700"/><h2 className="text-lg font-extrabold">Record fee payment</h2></div>
            <form onSubmit={recordPayment} className="mt-4 space-y-3">
              <Field label="Student"><StudentSelect students={students} value={payment.student_id} onChange={(v)=>setPayment(f=>({...f,student_id:v}))}/></Field>
              <div className="grid gap-3 sm:grid-cols-2"><Field label="Amount received (₦)"><input required type="number" min="0.01" step="0.01" value={payment.amount} onChange={(e)=>setPayment(f=>({...f,amount:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field><Field label="Payment method"><select value={payment.method} onChange={(e)=>setPayment(f=>({...f,method:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option>Cash</option><option>Transfer</option><option>Bank Deposit</option><option>Other</option></select></Field></div>
              <Field label="Allocate to invoice (optional)"><select value={payment.invoice_id} onChange={(e)=>setPayment(f=>({...f,invoice_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Unallocated payment</option>{invoices.filter(i=>!payment.student_id||i.students?.full_name).slice(0,30).map(i=><option key={i.id} value={i.id}>{i.students?.full_name || 'Student'} · {i.title} · {money(i.amount_due)} ({i.status || 'issued'})</option>)}</select></Field>
              <div className="grid gap-3 sm:grid-cols-2"><Field label="Payment date"><input type="date" value={payment.paid_on} onChange={(e)=>setPayment(f=>({...f,paid_on:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field><Field label="Reference (optional)"><input value={payment.reference} onChange={(e)=>setPayment(f=>({...f,reference:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field></div>
              <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={payment.verified} onChange={(e)=>setPayment(f=>({...f,verified:e.target.checked}))}/> Payment verified by administration (required before portal access)</label>
              <button disabled={saving || !students.length} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Record payment'}</button>
            </form>
            <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Recent payments</h3>{payments.slice(0,6).map(x=><Line key={x.id} left={x.students?.full_name || 'Student'} sub={`${x.receipt_no || 'Receipt pending'} · ${x.method || 'Payment'} · ${x.verified ? 'Verified' : 'Unverified'}`} right={money(x.amount)}/>)}{!payments.length&&<p className="mt-2 text-sm text-slate-500">No payments yet.</p>}</div>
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

        <div className="grid gap-5 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2"><Wallet className="text-emerald-700"/><h2 className="text-lg font-extrabold">Fee structures</h2></div>
            <p className="mt-1 text-sm text-slate-500">Enter only amounts approved by the school. Online payment is not connected.</p>
            <form onSubmit={createFeeStructure} className="mt-4 space-y-3">
              <Field label="Structure title"><input required value={feeStructure.title} onChange={(e)=>setFeeStructure(f=>({...f,title:e.target.value}))} placeholder="e.g. First Term Tuition" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Amount (₦)"><input required type="number" min="0" step="0.01" value={feeStructure.amount} onChange={(e)=>setFeeStructure(f=>({...f,amount:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></Field>
                <Field label="Class (optional)"><select value={feeStructure.class_id} onChange={(e)=>setFeeStructure(f=>({...f,class_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">All classes</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              </div>
              <Field label="Academic session (optional)"><select value={feeStructure.session_id} onChange={(e)=>setFeeStructure(f=>({...f,session_id:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Any session</option>{sessions.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
              <button disabled={saving} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Save fee structure'}</button>
            </form>
            <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Saved structures</h3>{feeStructures.length ? feeStructures.map(f=><Line key={f.id} left={f.title} sub={f.is_active?'Active':'Inactive'} right={money(f.amount)}/>) : <p className="mt-2 text-sm text-slate-500">No fee structures entered yet.</p>}</div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><div className="flex items-center gap-2"><Wallet className="text-emerald-700"/><h2 className="text-lg font-extrabold">Official 2026/2027 fee catalogue</h2></div><p className="mt-1 text-sm text-slate-500">Source: AL-ILMU-BREAK-DOWN- 2026-2027.pdf. Disputed totals must be confirmed before invoicing.</p></div>
              <span className={feeCatalogAvailable ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800" : "rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800"}>{feeCatalogAvailable ? "Catalogue loaded" : "Migration not detected"}</span>
            </div>
            {!feeCatalogAvailable ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">The official fee catalogue migration has not been detected in this database yet. Existing manual invoice tools remain available.</p> : <>
              {paymentInstructions.map((p) => <div key={p.id} className="mt-4 rounded-xl border border-slate-200 p-4">
                <p className="font-bold">{p.bank_name} · Account {p.account_number}</p>
                <p className="mt-1 text-sm text-slate-600">Page 1 account name: {p.account_name_printed_page_1}</p>
                <p className="text-sm text-slate-600">Pages 2–4 account name: {p.account_name_printed_pages_2_4}</p>
                <p className={p.is_verified ? "mt-2 text-sm font-bold text-emerald-700" : "mt-2 text-sm font-bold text-amber-700"}>{p.is_verified ? `Verified account name: ${p.confirmed_account_name}` : "Not verified — do not publish these details to parents as confirmed payment instructions."}</p>
                {!p.is_verified && <form onSubmit={(e)=>confirmBankDetails(e,p.id)} className="mt-3 flex flex-wrap gap-2">
                  <input value={confirmedAccountName} onChange={(e)=>setConfirmedAccountName(e.target.value)} placeholder="Exact bank-registered account name" className="min-w-[240px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"/>
                  <button disabled={saving} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">Confirm bank name</button>
                </form>}
              </div>)}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="py-2 pr-3">Track</th><th className="py-2 pr-3">Student</th><th className="py-2 pr-3">Level</th><th className="py-2 pr-3">Term</th><th className="py-2 pr-3">Printed total</th><th className="py-2 pr-3">Component sum</th><th className="py-2 pr-3">Status</th><th className="py-2">Action</th></tr></thead>
                  <tbody>{officialFeeSchedules.map((f)=><tr key={f.id} className="border-b border-slate-100 align-top">
                    <td className="py-2 pr-3 capitalize">{f.track_code.replaceAll('_',' ')}</td><td className="py-2 pr-3 capitalize">{f.student_type.replace('_',' ')}</td><td className="py-2 pr-3 capitalize">{f.level_code}</td><td className="py-2 pr-3 capitalize">{f.term_code}</td>
                    <td className="py-2 pr-3">{f.printed_total_with_feeding != null ? <>{money(f.printed_total_with_feeding)} with feeding<br/><span className="text-xs text-slate-500">{money(f.printed_total_without_feeding)} without feeding</span></> : money(f.printed_total)}</td>
                    <td className="py-2 pr-3">{f.calculated_total == null ? 'Not itemised' : money(f.calculated_total)}</td>
                    <td className="py-2 pr-3">{f.requires_confirmation ? <span className="font-bold text-amber-700">Needs confirmation</span> : f.calculated_total == null ? <span className="font-semibold text-slate-600">Printed total only</span> : <span className="font-bold text-emerald-700">{f.confirmed_at ? 'Admin confirmed' : 'No discrepancy flagged'}</span>}{f.confirmation_note && <p className="mt-1 max-w-[240px] text-xs text-slate-500">{f.confirmation_note}</p>}</td>
                    <td className="py-2">{f.requires_confirmation && <button disabled={saving} onClick={()=>confirmOfficialFee(f.id)} className="rounded-lg border border-amber-300 px-2 py-1 text-xs font-bold text-amber-800 disabled:opacity-50">Mark confirmed</button>}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            </>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2"><Utensils className="text-emerald-700"/><h2 className="text-lg font-extrabold">Feeding choices</h2></div>
            <p className="mt-1 text-sm text-slate-500">Two cooked meals daily. The meal plan is optional; food from home is always accepted. No prices or menus are published.</p>
            <div className="mt-4 divide-y divide-slate-100">
              {meals.length ? meals.map(m=><Line key={m.id} left={m.students?.full_name || 'Student'} sub={m.students?.admission_no || ''} right={m.opted_in?'School meal plan':'Food from home'}/>)
                : <p className="py-3 text-sm text-slate-500">No meal choices have been recorded yet (default: food from home).</p>}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><Bell className="text-emerald-700"/><h2 className="text-lg font-extrabold">In-app notifications</h2></div>
          <p className="mt-1 text-sm text-slate-500">Delivered only inside the school portals. No email, SMS or WhatsApp delivery is connected.</p>
          <form onSubmit={createNotification} className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Title"><input required value={notificationForm.title} onChange={(e)=>setNotificationForm(f=>({...f,title:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"/></Field>
            <Field label="Audience"><select value={notificationForm.audience_role} onChange={(e)=>setNotificationForm(f=>({...f,audience_role:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="parent">Parents</option><option value="teacher">Teachers</option><option value="student">Students</option><option value="admin">Administrators</option></select></Field>
            <label className="text-sm font-bold sm:col-span-2">Message<textarea required rows="3" value={notificationForm.body} onChange={(e)=>setNotificationForm(f=>({...f,body:e.target.value}))} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"/></label>
            <button disabled={saving} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2">{saving?'Sending…':'Create in-app notification'}</button>
          </form>
          <div className="mt-5 border-t border-slate-100 pt-3"><h3 className="text-sm font-extrabold">Recent notifications</h3>{notifications.length ? notifications.map(n=><Line key={n.id} left={n.title} sub={n.audience_role || 'Direct'} right={n.created_at?.slice(0,10)}/>) : <p className="mt-2 text-sm text-slate-500">No notifications yet.</p>}</div>
        </section>
      </>}
    </div>
  );
}

function Field({label,children}) { return <label className="block text-sm font-bold">{label}{children}</label>; }
function StudentSelect({students,value,onChange}) { return <select required value={value} onChange={(e)=>onChange(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">Select student</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} · {s.admission_no}</option>)}</select>; }
function Line({left,sub,right}) { return <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 text-sm last:border-0"><div className="min-w-0"><p className="truncate font-bold">{left}</p><p className="truncate text-xs text-slate-500">{sub}</p></div><b className="shrink-0">{right}</b></div>; }
