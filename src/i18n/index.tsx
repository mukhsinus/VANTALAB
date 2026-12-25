import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { Dict } from './ru';

export type { Dict };
export type Lang = 'ru' | 'uz' | 'en';
export const LANGS: Lang[] = ['ru', 'uz', 'en'];
export const LANG_NAMES: Record<Lang, string> = { ru: 'Русский', uz: 'O‘zbekcha', en: 'English' };

const loaders: Record<Lang, () => Promise<Dict>> = {
  ru: () => import('./ru').then(m => m.ru),
  uz: () => import('./uz').then(m => m.uz),
  en: () => import('./en').then(m => m.en),
};
const loaded: Partial<Record<Lang, Dict>> = {};

/** Each visitor downloads one language; the others arrive only if they switch. */
export async function loadDict(lang: Lang): Promise<Dict> {
  return (loaded[lang] ??= await loaders[lang]());
}

/** `/uz/services` → `{ lang: 'uz', path: '/services' }`. Russian lives at the root. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/(uz|en)(?=\/|$)/);
  const path = (m ? pathname.slice(m[0].length) : pathname).replace(/\/+$/, '') || '/';
  return { lang: (m?.[1] as Lang) ?? 'ru', path };
}

export function localize(lang: Lang, to: string): string {
  if (lang === 'ru') return to;
  // `/`, `/#x` and `/?x` hang directly on the prefix: `/uz#x`, not `/uz/#x`.
  return /^\/($|[#?])/.test(to) ? `/${lang}${to.slice(1)}` : `/${lang}${to}`;
}

interface Ctx {
  lang: Lang;
  t: Dict;
  /** Path without the language prefix. */
  path: string;
  to: (path: string) => string;
}

const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const value = useMemo<Ctx>(() => {
    const { lang, path } = splitPath(pathname);
    const t = loaded[lang] ?? loaded.ru ?? loaded.uz ?? loaded.en!;
    return { lang, path, t, to: p => localize(lang, p) };
  }, [pathname]);

  useEffect(() => {
    document.documentElement.lang = value.lang;
  }, [value.lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): Ctx {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}
