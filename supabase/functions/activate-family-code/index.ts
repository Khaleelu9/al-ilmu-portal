// Redeem a private single-use expiring activation code issued by the school.
//  - First code creates a reusable parent account (email + password).
//  - Further codes link additional children to the signed-in parent account.
//  - A separate linked student account is prepared ONLY for JSS 1–3 records
//    when an email is supplied. Nursery / Primary 1–5 remain parent-only.
// No public claim by admission number, class or date of birth is possible.
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? 'https://khaleelu9.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_RE = /^AIW-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function temporaryPassword(): string {
  // 16 chars, unambiguous alphabet; shown once to the verified parent.
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const origin = req.headers.get('origin');
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') ?? 'https://khaleelu9.github.io';
  if (origin && origin !== allowedOrigin) return json({ error: 'Origin not allowed.' }, 403);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceKey) return json({ error: 'Server configuration is incomplete.' }, 500);

  const adminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Invalid request body.' }, 400); }

  const code = String(body.code ?? '').trim().toUpperCase();
  if (!CODE_RE.test(code)) return json({ error: 'Enter the activation code issued by the school.' }, 400);

  const authorization = req.headers.get('Authorization');
  const authenticatedLink = Boolean(authorization?.startsWith('Bearer '));
  let parentUserId: string | null = null;
  let parentEmail: string | null = null;

  if (authenticatedLink) {
    const callerClient = createClient(url, anonKey, {
      global: { headers: { Authorization: authorization! } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await callerClient.auth.getUser();
    if (authError || !authData.user) return json({ error: 'Your session is invalid. Sign in again.' }, 401);
    const { data: callerProfile } = await adminClient
      .from('profiles').select('role').eq('id', authData.user.id).maybeSingle();
    if (callerProfile?.role !== 'parent') {
      return json({ error: 'Only a parent account can link additional children.' }, 403);
    }
    parentUserId = authData.user.id;
    parentEmail = authData.user.email ?? null;
  }

  // Validate the code before creating or consuming anything.
  const codeHash = await sha256(code);
  const { data: activation, error: codeError } = await adminClient
    .from('activation_codes')
    .select('id, student_id, expires_at, used_at')
    .eq('code_hash', codeHash)
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (codeError) return json({ error: 'Could not verify the activation code.' }, 500);
  if (!activation) {
    return json({ error: 'This activation code is invalid, already used, or expired. Contact the school office.' }, 403);
  }

  const { data: student, error: studentError } = await adminClient
    .from('students')
    .select('id, full_name, status, class_id, section_id, parent_guardian_name, portal_access_active')
    .eq('id', activation.student_id)
    .maybeSingle();
  if (studentError || !student) return json({ error: 'The linked student record is unavailable.' }, 404);
  if (!student.portal_access_active) {
    return json({ error: 'Portal access for this student is not yet approved and fee-verified.' }, 403);
  }

  const { data: classRow } = await adminClient
    .from('classes').select('name').eq('id', student.class_id).maybeSingle();
  const className = classRow?.name ?? '';
  const isJss = ['JSS 1', 'JSS 2', 'JSS 3'].includes(className);

  // For a new parent account, create the auth user BEFORE consuming the code so
  // an existing email never burns a valid code.
  let createdParentUserId: string | null = null;
  if (!parentUserId) {
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    if (!EMAIL_RE.test(email) || password.length < 8) {
      return json({ error: 'Enter a valid email address and a password of at least 8 characters.' }, 400);
    }
    const fullName = String(body.full_name ?? '').trim() || student.parent_guardian_name || email;
    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (createError || !created.user) {
      if (/already registered|already exists/i.test(createError?.message ?? '')) {
        return json(
          { error: 'An account with this email already exists. Sign in and enter the code inside the parent portal.' },
          409,
        );
      }
      return json({ error: createError?.message ?? 'Could not create the parent account.' }, 400);
    }
    createdParentUserId = created.user.id;
    parentUserId = created.user.id;
    parentEmail = email;

    const { error: profileError } = await adminClient.from('profiles').upsert({
      id: parentUserId, email, full_name: fullName, role: 'parent',
    });
    if (profileError) {
      await adminClient.auth.admin.deleteUser(parentUserId);
      return json({ error: profileError.message }, 500);
    }
  }

  // Atomic single-use redemption (race-safe via used_at IS NULL).
  const { data: redeemed, error: redeemError } = await adminClient
    .from('activation_codes')
    .update({ used_at: new Date().toISOString(), used_by: parentUserId })
    .eq('id', activation.id)
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .select('id')
    .maybeSingle();

  if (redeemError || !redeemed) {
    if (createdParentUserId) await adminClient.auth.admin.deleteUser(createdParentUserId);
    return json({ error: 'This activation code has just been used or has expired.' }, 409);
  }

  const { error: linkError } = await adminClient
    .from('parent_student_links')
    .upsert(
      [{ parent_profile_id: parentUserId!, student_id: student.id, relationship: 'Parent', is_primary: true }],
      { onConflict: 'parent_profile_id,student_id', ignoreDuplicates: true },
    );
  if (linkError) return json({ error: linkError.message }, 500);

  // Prepare a separate linked student account only for JSS 1–3, on explicit email.
  let studentAccount: { email: string; temporary_password: string } | null = null;
  const studentEmail = String(body.student_email ?? '').trim().toLowerCase();
  if (isJss && EMAIL_RE.test(studentEmail) && studentEmail !== parentEmail) {
    const { data: existingStudentLink } = await adminClient
      .from('student_profile_links').select('profile_id').eq('student_id', student.id).maybeSingle();
    if (!existingStudentLink) {
      const password = temporaryPassword();
      const { data: createdStudent, error: studentCreateError } = await adminClient.auth.admin.createUser({
        email: studentEmail,
        password,
        email_confirm: true,
        user_metadata: { full_name: student.full_name },
      });
      if (!studentCreateError && createdStudent.user) {
        const sid = createdStudent.user.id;
        await adminClient.from('profiles').upsert({
          id: sid, email: studentEmail, full_name: student.full_name, role: 'student',
        });
        await adminClient.from('student_profile_links').insert({ profile_id: sid, student_id: student.id });
        // Shown once to the verified parent — no claim that an email was sent.
        studentAccount = { email: studentEmail, temporary_password: password };
      }
    }
  }

  await adminClient.from('notifications').insert({
    recipient_profile_id: parentUserId,
    title: 'Family account active',
    body: 'Your parent account is linked to your child’s official school record.',
    category: 'account',
  });

  return json({
    success: true,
    message: authenticatedLink
      ? 'Child linked to your parent account.'
      : 'Parent account activated. Add your other children’s codes inside the portal.',
    student_name: student.full_name,
    student_account: studentAccount,
    online_payment_connected: false,
  });
});
