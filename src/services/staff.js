import { db, errorMessage, signedPhotoUrl } from '../lib/supabase.js';

/* ===========================================================================
 * staff.js — teaching and non-teaching staff directory
 * =========================================================================*/

const PHOTO_BUCKET = 'staff-photos';

export async function uploadStaffPhoto(file, staffId) {
  if (!file) return null;
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
  const path = `${(staffId || 'pending').replace(/[^a-z0-9/-]/gi, '_')}-${Date.now()}.${safeExt}`;

  const { error } = await db().storage.from(PHOTO_BUCKET).upload(path, file, {
    upsert: false,
    cacheControl: '3600',
    contentType: file.type || undefined,
  });
  if (error) throw new Error(errorMessage(error, 'Photo upload failed.'));
  return path;
}

export function staffPhotoUrl(path) {
  return signedPhotoUrl(PHOTO_BUCKET, path);
}

/** Generate the next staff ID client-side; the UNIQUE constraint guards it. */
export async function nextStaffId() {
  const { data, error } = await db()
    .from('staff')
    .select('staff_id')
    .like('staff_id', 'AIW-STF/%')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(errorMessage(error, 'Could not read staff records.'));

  let max = 0;
  for (const row of data || []) {
    const m = /(\d+)$/.exec(row.staff_id || '');
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `AIW-STF/${String(max + 1).padStart(4, '0')}`;
}

/**
 * Staff directory — search + filters + sorting + pagination.
 * @returns {{ rows: Array, total: number }}
 */
export async function listStaff({
  search = '',
  designation = null,
  status = null,
  sectionId = null,
  page = 1,
  pageSize = 12,
  sortBy = 'full_name',
  sortDir = 'asc',
} = {}) {
  let query = db().from('staff').select('*', { count: 'exact' });

  if (designation) query = query.eq('designation', designation);
  if (status) query = query.eq('employment_status', status);
  if (sectionId) query = query.eq('assigned_section_id', sectionId);

  const term = search.trim();
  if (term) {
    const safe = term.replace(/[%_,()]/g, ' ').trim();
    query = query.or(
      `full_name.ilike.%${safe},staff_id.ilike.%${safe},` +
        `phone.ilike.%${safe},email.ilike.%${safe},qualification.ilike.%${safe}`,
    );
  }

  const allowed = new Set(['full_name', 'staff_id', 'designation', 'employment_date', 'employment_status']);
  const column = allowed.has(sortBy) ? sortBy : 'full_name';
  query = query.order(column, { ascending: sortDir === 'asc', nullsFirst: false });

  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(errorMessage(error, 'Could not load staff.'));
  return { rows: data || [], total: count ?? 0 };
}

export async function getStaff(id) {
  const { data, error } = await db().from('staff').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(errorMessage(error, 'Could not load that staff member.'));
  return data;
}

/** Class assignments for a staff member (array of class ids). */
export async function fetchStaffClassIds(staffId) {
  const { data, error } = await db()
    .from('staff_class_assignments')
    .select('class_id')
    .eq('staff_id', staffId);
  if (error) throw new Error(errorMessage(error, 'Could not load class assignments.'));
  return (data || []).map((r) => r.class_id);
}

/** Replace a staff member's class assignments in one shot. */
export async function setStaffClassIds(staffId, classIds) {
  const client = db();
  const { error: delError } = await client
    .from('staff_class_assignments')
    .delete()
    .eq('staff_id', staffId);
  if (delError) throw new Error(errorMessage(delError, 'Could not update class assignments.'));

  if (classIds?.length) {
    const rows = classIds.map((class_id) => ({ staff_id: staffId, class_id }));
    const { error } = await client.from('staff_class_assignments').insert(rows);
    if (error) throw new Error(errorMessage(error, 'Could not update class assignments.'));
  }
}

export async function createStaff(payload, photoFile, classIds = []) {
  const client = db();

  let photoPath = null;
  if (photoFile) photoPath = await uploadStaffPhoto(photoFile, payload.staff_id || 'new');

  const { data, error } = await client
    .from('staff')
    .insert({ ...payload, photo_path: photoPath })
    .select()
    .single();

  if (error) {
    if (photoPath) {
      try {
        await client.storage.from(PHOTO_BUCKET).remove([photoPath]);
      } catch {
        /* ignore */
      }
    }
    throw new Error(errorMessage(error, 'Could not register the staff member.'));
  }

  await setStaffClassIds(data.id, classIds);
  return data;
}

export async function updateStaff(id, payload, photoFile, classIds = null) {
  const client = db();
  const patch = { ...payload };

  if (photoFile) {
    patch.photo_path = await uploadStaffPhoto(photoFile, payload.staff_id || 'staff');
  }

  const { data, error } = await client.from('staff').update(patch).eq('id', id).select().single();
  if (error) throw new Error(errorMessage(error, 'Could not save the staff member.'));

  if (classIds !== null) await setStaffClassIds(id, classIds);
  return data;
}
