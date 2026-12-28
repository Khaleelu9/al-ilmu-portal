import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import {
  fetchProfile,
  initialsFrom,
  ROLE_LABELS,
  signIn as authSignIn,
  signOut as authSignOut,
} from '../services/auth.js';

/**
 * Real Supabase Auth for Phase 1.
 *
 *  - persists the session (Supabase stores it in localStorage and refreshes it)
 *  - loads the profile row that carries `role`
 *  - flags PASSWORD_RECOVERY so the reset-password screen can open
 *
 * Phase 1 ships a single central administrator; teacher / parent / student
 * roles exist in the schema and will be enabled in later phases.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [initialising, setInitialising] = useState(isSupabaseConfigured);
  const [recovery, setRecovery] = useState(false);

  // Bootstrap: restore any persisted session, then subscribe to changes.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setInitialising(false);
      return undefined;
    }

    let alive = true;

    const loadProfile = async (user) => {
      if (!user) {
        if (alive) setProfile(null);
        return;
      }
      try {
        const row = await fetchProfile(user.id);
        if (alive) setProfile(row);
      } catch {
        // Profile unreadable (RLS / missing row) — leave null; the app shows
        // a clear "account not provisioned" message rather than crashing.
        if (alive) setProfile(null);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data?.session ?? null);
      loadProfile(data?.session?.user ?? null);
      setInitialising(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!alive) return;
      setSession(newSession ?? null);
      loadProfile(newSession?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (event === 'SIGNED_OUT') {
        setProfile(null);
        setRecovery(false);
      }
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    const user = await authSignIn(email, password);
    // Re-read the profile so `role` is correct before any route renders.
    const row = await fetchProfile(user.id).catch(() => null);
    setProfile(row);
    return row;
  }, []);

  const signOut = useCallback(async () => {
    await authSignOut();
    setSession(null);
    setProfile(null);
    setRecovery(false);
  }, []);

  const clearRecovery = useCallback(() => setRecovery(false), []);

  const user = useMemo(() => {
    if (!session?.user) return null;
    const name = profile?.full_name || session.user.email || 'Administrator';
    const role = profile?.role || null;
    return {
      id: session.user.id,
      email: session.user.email,
      name,
      role,
      roleLabel: ROLE_LABELS[role] || 'Account pending',
      initials: initialsFrom(profile?.full_name, session.user.email),
    };
  }, [session, profile]);

  const role = user?.role ?? null;
  const isAuthenticated = Boolean(session && user);
  // Phase 1 is admin-only: a signed-in non-admin is not yet allowed in.
  const isAdmin = role === 'admin';

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      session,
      user,
      role,
      isAuthenticated,
      isAdmin,
      initialising,
      recovery,
      clearRecovery,
      signIn,
      signOut,
    }),
    [session, user, role, isAuthenticated, isAdmin, initialising, recovery, clearRecovery, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
