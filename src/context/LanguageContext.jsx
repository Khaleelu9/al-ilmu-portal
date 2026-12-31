import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { DICTIONARIES, translate } from '../i18n/dictionaries.js';

const STORAGE_KEY = 'aiwt_lang';

function readStored() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v && DICTIONARIES[v]) return v;
  } catch {
    /* storage blocked */
  }
  return 'en';
}

const LanguageContext = createContext(null);

/**
 * Public-site language state (EN / HA / AR) with true document-level RTL.
 *
 * The dashboard keeps its own tested LTR chrome (`dir="ltr"` on its root);
 * Arabic strings inside the admin portal already set `dir="rtl"` per field.
 */
export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStored);
  const location = useLocation();
  const path = location.pathname || '/';

  // Public routes and /login follow the chosen language; the admin portal
  // keeps LTR chrome so its form layout and icon positions stay intact.
  const isPublic = path === '/' || path === '/login' || path === '/reset-password'
    || path === '/apply' || path === '/activate';
  const dir = isPublic && lang === 'ar' ? 'rtl' : 'ltr';
  const htmlLang = isPublic ? lang : 'en';

  useEffect(() => {
    const root = document.documentElement;
    root.lang = htmlLang;
    root.dir = dir;
  }, [htmlLang, dir]);

  const setLang = useCallback((next) => {
    if (!DICTIONARIES[next]) return;
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked — language works for this session */
    }
  }, []);

  const t = useCallback((key) => translate(lang, key), [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t, dir, isRtl: dir === 'rtl' }),
    [lang, setLang, t, dir],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside <LanguageProvider>');
  return ctx;
}
