import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client for Phase 1.
 *
 * The two values come from `.env` locally and from GitHub Actions repository
 * secrets on the Pages build (see .github/workflows/deploy.yml). When they are
 * missing the app renders a setup gate instead of crashing, so the public
 * landing page keeps working before the backend is connected.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // PKCE returns `?code=...` in the query string, which survives
        // HashRouter's `#/route` fragment on GitHub Pages.
        flowType: 'pkce',
      },
    })
  : null;

/** Throws a developer-readable error instead of a null-deref deep in a service. */
export function db() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env and set ' +
        'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    );
  }
  return supabase;
}

/** Turn a storage path (or null) into a short-lived signed URL for an <img>. */
export async function signedPhotoUrl(bucket, path, seconds = 3600 * 6) {
  if (!path) return null;
  if (!isSupabaseConfigured) return null;

  // Already a full URL (legacy rows) — use as-is.
  if (/^https?:\/\//i.test(path)) return path;

  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, seconds);
  if (error) return null;
  return data?.signedUrl ?? null;
}

/** Human-readable message for a Supabase/Auth error. */
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  const msg = error.message || error.error_description || error.error || '';
  if (/row-level security/i.test(msg)) {
    return 'Your account does not have permission to do that.';
  }
  if (/duplicate key|unique constraint/i.test(msg)) {
    return 'That record already exists — check for a duplicate admission number or staff ID.';
  }
  if (/invalid login credentials/i.test(msg)) return 'Incorrect email or password.';
  if (/email not confirmed/i.test(msg)) return 'Please confirm your email address first.';
  if (/rate limit|too many requests/i.test(msg)) return 'Too many attempts. Wait a moment and retry.';
  if (/fetch failed|network|Failed to fetch/i.test(msg)) {
    return 'Cannot reach the server. Check your connection and try again.';
  }
  return msg || fallback;
}
