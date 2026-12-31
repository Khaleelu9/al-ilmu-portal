import { db, errorMessage, isSupabaseConfigured } from '../lib/supabase.js';

/**
 * Lifecycle service — public applications, secure family activation,
 * in-app notifications and optional meal subscription.
 * No service-role key, no fake delivery, no invented records.
 */

/** Verified structure from supabase/schema.sql (deactivated classes excluded). */
const FALLBACK_STRUCTURE = {
  sections: [
    { id: 'nursery', code: 'nursery', name: 'NURSERY' },
    { id: 'primary', code: 'primary', name: 'PRIMARY' },
    { id: 'secondary', code: 'secondary', name: 'SECONDARY' },
    { id: 'islamiyya', code: 'islamiyya', name: 'ISLAMIYYA' },
    { id: 'tahfiz', code: 'tahfiz', name: 'TAHFIZ' },
  ],
  classes: [
    { id: 'c-pre', section_id: 'nursery', name: 'Pre-Nursery' },
    { id: 'c-n1', section_id: 'nursery', name: 'Nursery 1' },
    { id: 'c-n2', section_id: 'nursery', name: 'Nursery 2' },
    { id: 'c-p1', section_id: 'primary', name: 'Primary 1' },
    { id: 'c-p2', section_id: 'primary', name: 'Primary 2' },
    { id: 'c-p3', section_id: 'primary', name: 'Primary 3' },
    { id: 'c-p4', section_id: 'primary', name: 'Primary 4' },
    { id: 'c-p5', section_id: 'primary', name: 'Primary 5' },
    { id: 'c-j1', section_id: 'secondary', name: 'JSS 1' },
    { id: 'c-j2', section_id: 'secondary', name: 'JSS 2' },
    { id: 'c-j3', section_id: 'secondary', name: 'JSS 3' },
    { id: 'c-i1', section_id: 'islamiyya', name: 'فصل أبي بكر الصديق' },
    { id: 'c-i2', section_id: 'islamiyya', name: 'فصل عمر بن الخطاب' },
    { id: 'c-i3', section_id: 'islamiyya', name: 'فصل عثمان بن عفان' },
    { id: 'c-i4', section_id: 'islamiyya', name: 'فصل علي بن أبي طالب' },
    { id: 'c-i5', section_id: 'islamiyya', name: 'فصل يزيد بن معاوية' },
    { id: 'c-i6', section_id: 'islamiyya', name: 'فصل معاوية بن أبي سفيان' },
    { id: 'c-i7', section_id: 'islamiyya', name: 'صف الأول المتوسط' },
    { id: 'c-i8', section_id: 'islamiyya', name: 'صف الثاني المتوسط' },
    { id: 'c-i9', section_id: 'islamiyya', name: 'صف الثالث المتوسط' },
  ],
};

/** Active sections and classes from the school database, with seed fallback. */
export async function getPublicStructure() {
  if (!isSupabaseConfigured) return { ...FALLBACK_STRUCTURE, source: 'seed' };
  try {
    const [sectionsResult, classesResult] = await Promise.all([
      db().from('sections').select('id, code, name, sort_order').eq('is_active', true).order('sort_order'),
      db().from('classes').select('id, section_id, name, category, sort_order').eq('is_active', true).order('sort_order'),
    ]);
    if (sectionsResult.error || classesResult.error) {
      return { ...FALLBACK_STRUCTURE, source: 'seed' };
    }
    if (!sectionsResult.data?.length) return { ...FALLBACK_STRUCTURE, source: 'seed' };
    return {
      sections: sectionsResult.data,
      classes: classesResult.data ?? [],
      source: 'database',
    };
  } catch {
    return { ...FALLBACK_STRUCTURE, source: 'seed' };
  }
}

/** Submit a pending application. No portal access, fee or student record is created here. */
export async function submitApplication(form) {
  const payload = {
    child_full_name: form.childFullName.trim(),
    child_arabic_name: form.childArabicName.trim() || null,
    gender: form.gender,
    date_of_birth: form.dateOfBirth || null,
    previous_school: form.previousSchool.trim() || null,
    medical_info: form.medicalInfo.trim() || null,
    requested_section_id: form.requestedSectionId || null,
    requested_class_id: form.requestedClassId || null,
    guardian_name: form.guardianName.trim(),
    guardian_phone: form.guardianPhone.trim(),
    guardian_email: form.guardianEmail.trim() || null,
    residential_address: form.residentialAddress.trim() || null,
  };
  const { data, error } = await db().from('admission_applications').insert(payload)
    .select('id, reference, status').single();
  if (error) throw new Error(errorMessage(error, 'Could not submit the application.'));
  return data;
}

/** Invoke a deployed Supabase Edge Function with the current user's token. */
export async function callEdgeFunction(name, body) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const session = (await db().auth.getSession()).data?.session;
  const { data, error } = await db().functions.invoke(name, {
    body,
    headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
  });
  if (error) {
    const detail = error.context?.error || error.message;
    throw new Error(typeof detail === 'string' ? detail : errorMessage(error));
  }
  return data;
}

export function requestActivationCode(payload) {
  return callEdgeFunction('activate-family-code', payload);
}

export function generateActivationCode(studentId, parentHint = '') {
  return callEdgeFunction('issue-activation-code', { student_id: studentId, parent_hint: parentHint });
}

export function inviteSchoolAccount(payload) {
  return callEdgeFunction('provision-school-account', payload);
}

/** In-app notifications for the signed-in account only. */
export async function getNotifications() {
  const { data, error } = await db().from('notifications')
    .select('id, title, body, category, read_at, created_at')
    .order('created_at', { ascending: false }).limit(50);
  if (error) throw new Error(errorMessage(error));
  return data ?? [];
}

export async function markNotificationRead(id) {
  const { error } = await db().from('notifications')
    .update({ read_at: new Date().toISOString() }).eq('id', id);
  if (error) throw new Error(errorMessage(error));
}

/** Optional school meal subscription; default is food from home (no charge). */
export async function getMealSubscriptions(studentIds) {
  if (!studentIds?.length) return [];
  const { data, error } = await db().from('meal_subscriptions')
    .select('id, student_id, opted_in, updated_at').in('student_id', studentIds);
  if (error) throw new Error(errorMessage(error));
  return data ?? [];
}

export async function setMealSubscription(studentId, optedIn, sessionId = null) {
  const { error } = await db().from('meal_subscriptions').upsert(
    { student_id: studentId, session_id: sessionId, opted_in: optedIn, updated_by: (await db().auth.getUser()).data?.user?.id },
    { onConflict: 'student_id' },
  );
  if (error) throw new Error(errorMessage(error));
}
