import { db, errorMessage } from '../lib/supabase.js';

/* ===========================================================================
 * structure.js — sections, classes, academic sessions, subjects
 * =========================================================================*/

/** All five sections, ordered for display. */
export async function fetchSections() {
  const { data, error } = await db()
    .from('sections')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(errorMessage(error, 'Could not load sections.'));
  return data || [];
}

/**
 * Classes, optionally narrowed to one section.
 * For Islamiyya, pass `category` to keep the two categories strictly apart.
 */
export async function fetchClasses({ sectionId, category, activeOnly = false } = {}) {
  let query = db().from('classes').select('*').order('sort_order', { ascending: true });
  if (sectionId) query = query.eq('section_id', sectionId);
  if (category) query = query.eq('category', category);
  if (activeOnly) query = query.eq('is_active', true);

  const { data, error } = await query;
  if (error) throw new Error(errorMessage(error, 'Could not load classes.'));
  return data || [];
}

/** Distinct categories inside a section (Islamiyya → its two Arabic parts). */
export function categoriesOf(classes) {
  const seen = [];
  for (const c of classes) {
    if (c.category && !seen.includes(c.category)) seen.push(c.category);
  }
  return seen;
}

/* ------------------------------------------------------------------ sessions */

export async function fetchSessions() {
  const { data, error } = await db()
    .from('academic_sessions')
    .select('*')
    .order('name', { ascending: false });
  if (error) throw new Error(errorMessage(error, 'Could not load academic sessions.'));
  return data || [];
}

export async function createSession({ name, startsOn, endsOn, makeActive = false }) {
  const { data, error } = await db()
    .from('academic_sessions')
    .insert({
      name: name.trim(),
      starts_on: startsOn || null,
      ends_on: endsOn || null,
      is_active: Boolean(makeActive),
    })
    .select()
    .single();
  if (error) throw new Error(errorMessage(error, 'Could not create that session.'));
  return data;
}

/** Activating one session deactivates the rest (single-active constraint). */
export async function setActiveSession(id) {
  const client = db();
  const { error: clearError } = await client
    .from('academic_sessions')
    .update({ is_active: false })
    .eq('is_active', true)
    .neq('id', id);
  if (clearError) throw new Error(errorMessage(clearError, 'Could not switch session.'));

  const { data, error } = await client
    .from('academic_sessions')
    .update({ is_active: true })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(errorMessage(error, 'Could not switch session.'));
  return data;
}

/* ------------------------------------------------------------------- subjects */

export async function fetchSubjects() {
  const { data, error } = await db()
    .from('subjects')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(errorMessage(error, 'Could not load subjects.'));
  return data || [];
}

/* ------------------------------------------------- Tahfiz levels (admin CRUD) */

/** Admin-managed Tahfiz levels — the Tahfiz section ships empty on purpose. */
export async function createClass({ sectionId, name, nameArabic = null, category = null }) {
  const { data, error } = await db()
    .from('classes')
    .insert({
      section_id: sectionId,
      name: name.trim(),
      name_arabic: nameArabic?.trim() || null,
      category: category || null,
      sort_order: 999,
    })
    .select()
    .single();
  if (error) throw new Error(errorMessage(error, 'Could not add that class.'));
  return data;
}

export async function updateClass(id, patch) {
  const { data, error } = await db()
    .from('classes')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(errorMessage(error, 'Could not update that class.'));
  return data;
}

export async function deleteClass(id) {
  const { error } = await db().from('classes').delete().eq('id', id);
  if (error) throw new Error(errorMessage(error, 'Could not delete that class.'));
}
