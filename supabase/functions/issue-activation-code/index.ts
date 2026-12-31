// Issue a private, single-use, expiring activation code for one verified student.
// Admin only. The plaintext code is returned ONCE; only its SHA-256 hash is stored.
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? 'https://khaleelu9.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

function makeCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous 0/O/1/I
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return `AIW-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}`;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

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
  if (profileError || callerProfile?.role !== 'admin') {
    return json({ error: 'Only the central administrator can issue activation codes.' }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Invalid request body.' }, 400); }
  const studentId = String(body.student_id ?? '').trim();
  const parentHint = String(body.parent_hint ?? '').trim().toLowerCase() || null;
  if (!studentId) return json({ error: 'Select a student record.' }, 400);

  const { data: student, error: studentError } = await adminClient
    .from('students').select('id, full_name, portal_access_active, status').eq('id', studentId).maybeSingle();
  if (studentError || !student) return json({ error: 'The selected student record could not be verified.' }, 404);
  if (!student.portal_access_active) {
    return json(
      { error: 'Portal access is locked until management approval and verified school-fee payment are recorded.' },
      409,
    );
  }

  const { data: existingCode } = await adminClient
    .from('activation_codes').select('id').eq('student_id', studentId).is('used_at', null).maybeSingle();
  if (existingCode) {
    return json({ error: 'An unused activation code already exists for this student.' }, 409);
  }

  const code = makeCode();
  const codeHash = await sha256(code);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const { error: insertError } = await adminClient.from('activation_codes').insert({
    code_hash: codeHash,
    student_id: studentId,
    parent_hint: parentHint,
    expires_at: expiresAt,
    created_by: authData.user.id,
  });
  if (insertError) {
    return json({ error: insertError.message.includes('unique') ? 'An unused code already exists for this student.' : insertError.message }, 409);
  }

  await adminClient.from('notifications').insert({
    recipient_profile_id: authData.user.id,
    title: 'Activation code issued',
    body: 'A private single-use activation code was issued. Deliver it securely to the verified parent.',
    category: 'security',
  });

  // Plaintext code is returned exactly once — never stored, logged or emailed.
  return json({
    success: true,
    code,
    expires_at: expiresAt,
    student_name: student.full_name,
    note: 'Show this code once to the verified parent. It expires in 30 days and works a single time.',
  });
});
