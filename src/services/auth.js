import { db, errorMessage } from '../lib/supabase.js';

/* ===========================================================================
 * auth.js — Supabase Auth (email + password) for the central administrator.
 * =========================================================================*/

/**
 * Where Supabase sends the user back after a password-reset email.
 * Must NOT contain a `#` fragment: PKCE returns `?code=...` in the query
 * string, and a hash here would swallow it (HashRouter owns the fragment).
 */
export function resetRedirectUrl() {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}`;
}

export async function signIn(email, password) {
  const { data, error } = await db().auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(errorMessage(error, 'Sign-in failed.'));
  return data.user;
}

export async function signOut() {
  try {
    await db().auth.signOut();
  } catch {
    /* local session is cleared regardless */
  }
}

export async function requestPasswordReset(email) {
  const { error } = await db().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: resetRedirectUrl(),
  });
  if (error) {
    throw new Error(errorMessage(error, 'Could not send the password reset link.'));
  }
}

export async function updatePassword(newPassword) {
  const { error } = await db().auth.updateUser({ password: newPassword });
  if (error) throw new Error(errorMessage(error, 'Could not update the password.'));
}

/** The signed-in user's profile row (role lives here). */
export async function fetchProfile(userId) {
  const { data, error } = await db()
    .from('profiles')
    .select('id, email, full_name, phone, role, avatar_url')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(errorMessage(error, 'Could not load your profile.'));
  return data;
}

export const ROLE_LABELS = {
  admin: 'Central Administrator',
  teacher: 'Teacher',
  parent: 'Parent',
  student: 'Student',
};

export function initialsFrom(name, email) {
  const source = (name || email || '').trim();
  if (!source) return 'A';
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  const first = parts[0]?.[0] || '';
  const second = parts.length > 1 ? parts[parts.length - 1][0] : parts[0]?.[1] || '';
  return (first + second).toUpperCase();
}
