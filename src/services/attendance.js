import { db, errorMessage } from '../lib/supabase.js';

/* ===========================================================================
 * attendance.js — daily roll call (Phase 2)
 *
 * One row per student per day in `public.attendance`; the dashboard's
 * "Present Today" / "Absent Today" cards count this table live.
 * =========================================================================*/

/** Active students of one class, ordered for roll call. */
export async function fetchRoster(classId) {
  const { data, error } = await db()
    .from('students')
    .select('id, admission_no, full_name, arabic_name, gender')
    .eq('class_id', classId)
    .eq('status', 'Active')
    .order('full_name', { ascending: true, nullsFirst: false });
  if (error) throw new Error(errorMessage(error, 'Could not load the class roll.'));
  return data || [];
}

/**
 * Marks already recorded for one day.
 * @returns {Object} { [studentId]: 'Present' | 'Absent' | 'Late' }
 */
export async function fetchDayMarks(day) {
  const { data, error } = await db()
    .from('attendance')
    .select('student_id, status')
    .eq('day', day);
  if (error) throw new Error(errorMessage(error, 'Could not load attendance for that day.'));

  const map = {};
  for (const row of data || []) map[row.student_id] = row.status;
  return map;
}

/**
 * Save a class's roll call for `day`.
 * The (student_id, day) unique key turns this into an upsert: re-marking a
 * student for the same day simply replaces the previous status.
 *
 * @param {{ day: string, classId: string, sessionId?: string|null, marks: Object<string,string> }} args
 * @returns {Promise<number>} how many marks were written
 */
export async function saveDayMarks({ day, classId, sessionId = null, marks }) {
  const rows = Object.entries(marks || {})
    .filter(([, status]) => status === 'Present' || status === 'Absent' || status === 'Late')
    .map(([student_id, status]) => ({
      student_id,
      class_id: classId,
      session_id: sessionId,
      day,
      status,
    }));

  if (!rows.length) return 0;

  const { data, error } = await db()
    .from('attendance')
    .upsert(rows, { onConflict: 'student_id,day' })
    .select();
  if (error) throw new Error(errorMessage(error, 'Could not save attendance.'));
  return (data || []).length;
}
