import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { demoAccounts } from '../data/mockData.js';

/**
 * Phase 1 "auth" — no backend yet.
 * A demo login simply records which role is signed in (persisted to localStorage)
 * so the protected /dashboard/* routes know who to render.
 * Swap `signIn` for a real Supabase / Node session later; the rest of the app
 * only ever reads `user.role` and `user.name`.
 */
const AuthContext = createContext(null);

const STORAGE_KEY = 'alilmu.portal.session';

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !demoAccounts[parsed.role]) return null;
    return { ...demoAccounts[parsed.role], ...parsed };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession());

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ role: user.role, signedInAt: Date.now() }),
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      /* storage blocked — session simply won't persist */
    }
  }, [user]);

  const signIn = useCallback((role) => {
    const account = demoAccounts[role];
    if (!account) throw new Error(`Unknown role: ${role}`);
    setUser({ ...account });
    return account;
  }, []);

  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, role: user?.role ?? null, isAuthenticated: Boolean(user), signIn, signOut }),
    [user, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
