import { db, errorMessage } from '../lib/supabase.js';

/* ===========================================================================
 * dashboard.js — every number on the admin dashboard comes from here.
 * All counts are real `count: exact` queries against Supabase; nothing is
 * hard-coded. Fee tables start empty, so the money cards honestly read 0.
 * =========================================================================*/

const todayISO = () => new Date().toISOString().slice(0, 10);

async function count(table, { filters = [] } = {}) {
  let query = db().from(table).select('id', { count: 'exact', head: true });
  for (const [column, value, op] of filters) {
    query = op === 'eq' ? query.eq(column, value) : query.neq(column, value);
  }
  const { count: n, error } = await query;
  if (error) throw new Error(errorMessage(error, 'Could not load dashboard counts.'));
  return n ?? 0;
}

/**
 * One round-trip worth of dashboard data.
 * @param {Array} sections - the five section rows (for population cards)
 */
export async function fetchDashboardStats(sections = []) {
  const today = todayISO();

  const [
    totalStudents,
    activeStudents,
    teachingStaff,
    nonTeachingStaff,
    totalClasses,
    presentToday,
    absentToday,
    lateToday,
    feesCollected,
    recentStudents,
    recentActivities,
  ] = await Promise.all([
    count('students'),
    count('students', { filters: [['status', 'Active', 'eq']] }),
    count('staff', { filters: [['designation', 'Teaching', 'eq']] }),
    count('staff', { filters: [['designation', 'Non-Teaching', 'eq']] }),
    count('classes', { filters: [['is_active', true, 'eq']] }),
    count('attendance', { filters: [['day', today, 'eq'], ['status', 'Present', 'eq']] }),
    count('attendance', { filters: [['day', today, 'eq'], ['status', 'Absent', 'eq']] }),
    count('attendance', { filters: [['day', today, 'eq'], ['status', 'Late', 'eq']] }),
    sumFees(),
    fetchRecentStudents(),
    fetchRecentActivities(),
  ]);

  // One count per section — five cheap head-count queries in parallel.
  const population = await Promise.all(
    sections.map(async (s) => ({
      sectionId: s.id,
      code: s.code,
      count: await count('students', {
        filters: [['section_id', s.id, 'eq'], ['status', 'Active', 'eq']],
      }),
    })),
  );

  return {
    totalStudents,
    activeStudents,
    teachingStaff,
    nonTeachingStaff,
    totalClasses,
    presentToday,
    absentToday,
    lateToday,
    feesCollected,
    // No fee structures exist in Phase 1 — always 0 until Phase 3.
    outstandingFees: 0,
    population,
    recentStudents,
    recentActivities,
  };
}

async function sumFees() {
  const { data, error } = await db().from('fee_payments').select('amount');
  if (error) throw new Error(errorMessage(error, 'Could not load fee totals.'));
  return (data || []).reduce((sum, r) => sum + Number(r.amount || 0), 0);
}

async function fetchRecentStudents() {
  const { data, error } = await db()
    .from('students')
    .select('id, admission_no, full_name, arabic_name, gender, admission_date, status, photo_path, class_id, section_id')
    .order('admission_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(6);
  if (error) throw new Error(errorMessage(error, 'Could not load recent admissions.'));
  return data || [];
}

async function fetchRecentActivities() {
  const { data, error } = await db()
    .from('activities')
    .select('id, action, entity, actor_name, detail, created_at')
    .order('created_at', { ascending: false })
    .limit(8);
  if (error) throw new Error(errorMessage(error, 'Could not load recent activity.'));
  return data || [];
}
