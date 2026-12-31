import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? 'https://khaleelu9.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const origin = req.headers.get('origin');
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') ?? 'https://khaleelu9.github.io';
  if (origin && origin !== allowedOrigin) return json({ error: 'Origin not allowed.' }, 403);

  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sign in as a school administrator first.' }, 401);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceKey) return json({ error: 'Server configuration is incomplete.' }, 500);

  const callerClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const adminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await callerClient.auth.getUser();
  if (authError || !authData.user) return json({ error: 'Your session is invalid. Sign in again.' }, 401);

  const { data: callerProfile, error: profileError } = await adminClient
    .from('profiles').select('role').eq('id', authData.user.id).maybeSingle();
  if (profileError || callerProfile?.role !== 'admin') return json({ error: 'Only the central administrator can create school accounts.' }, 403);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Invalid request body.' }, 400); }

  const email = String(body.email ?? '').trim().toLowerCase();
  const fullName = String(body.full_name ?? '').trim();
  const phone = String(body.phone ?? '').trim() || null;
  const role = String(body.role ?? '');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !fullName) {
    return json({ error: 'Enter a valid email address and full name.' }, 400);
  }
  if (!['teacher', 'parent', 'student'].includes(role)) return json({ error: 'Choose teacher, parent or student.' }, 400);

  const staffId = typeof body.staff_id === 'string' ? body.staff_id : '';
  const studentId = typeof body.student_id === 'string' ? body.student_id : '';
  const studentIds = Array.isArray(body.student_ids)
    ? [...new Set(body.student_ids.filter((x): x is string => typeof x === 'string'))]
    : [];

  if (role === 'teacher') {
    if (!staffId) return json({ error: 'Select the staff record for this teacher.' }, 400);
    const { data, error } = await adminClient.from('staff').select('id, designation').eq('id', staffId).maybeSingle();
    if (error || !data || data.designation !== 'Teaching') return json({ error: 'The selected staff record is not a teaching staff member.' }, 400);
  }
  if (role === 'parent') {
    if (!studentIds.length || studentIds.length > 10) return json({ error: 'Select between 1 and 10 children for this parent account.' }, 400);
    const { data, error } = await adminClient.from('students').select('id').in('id', studentIds);
    if (error || data?.length !== studentIds.length) return json({ error: 'One or more selected student records could not be verified.' }, 400);
  }
  if (role === 'student') {
    if (!studentId) return json({ error: 'Select the student record for this account.' }, 400);
    const { data, error } = await adminClient.from('students').select('id').eq('id', studentId).maybeSingle();
    if (error || !data) return json({ error: 'The selected student record could not be verified.' }, 400);
  }

  const redirectTo = Deno.env.get('INVITE_REDIRECT_URL') ?? 'https://khaleelu9.github.io/al-ilmu-portal/';
  const { data: invite, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo,
  });
  if (inviteError || !invite.user) return json({ error: inviteError?.message ?? 'Could not send the invitation.' }, 400);

  const newUserId = invite.user.id;
  try {
    const { error: upsertError } = await adminClient.from('profiles').upsert({
      id: newUserId, email, full_name: fullName, phone, role,
    });
    if (upsertError) throw upsertError;

    // Remove any previous mapping so a re-provisioned account has one clear role.
    await Promise.all([
      adminClient.from('teacher_staff_links').delete().eq('profile_id', newUserId),
      adminClient.from('parent_student_links').delete().eq('parent_profile_id', newUserId),
      adminClient.from('student_profile_links').delete().eq('profile_id', newUserId),
    ]);

    if (role === 'teacher') {
      const { error } = await adminClient.from('teacher_staff_links').insert({ profile_id: newUserId, staff_id: staffId });
      if (error) throw error;
    } else if (role === 'parent') {
      const { error } = await adminClient.from('parent_student_links').insert(
        studentIds.map((id) => ({ parent_profile_id: newUserId, student_id: id, relationship: 'Parent' })),
      );
      if (error) throw error;
    } else {
      const { error } = await adminClient.from('student_profile_links').insert({ profile_id: newUserId, student_id: studentId });
      if (error) throw error;
    }

    return json({ success: true, message: 'Invitation sent. The account is linked to the selected school record.' });
  } catch (error) {
    await adminClient.auth.admin.deleteUser(newUserId);
    return json({ error: error instanceof Error ? error.message : 'Account setup failed; the invitation was rolled back.' }, 500);
  }
});
