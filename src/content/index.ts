import { splitPath, type Dict, type Lang } from '@/i18n';
import { durationFrom, fill, money } from '@/i18n/format';
import { SERVICES } from '@/data/pricing';
import { GUIDES, OFFERS, pathOf } from '@/data/pages';
import type { Text } from './types';

const files = import.meta.glob<{ default: Text }>('./{ru,uz,en}/*.ts');
const ready = new Map<string, Text>();

/** Страницы, у которых есть свой текст. Остальные собраны из словаря. */
export const TEXT_PATHS = [...OFFERS.map(o => pathOf(o.id)), '/about', '/guides', ...GUIDES.map(g => pathOf(g.id))];

const key = (lang: Lang, path: string) => `./${lang}/${path.split('/').pop()}.ts`;

/** Один язык и одна страница: остальное не скачивается. */
export async function loadText(lang: Lang, path: string): Promise<Text | null> {
  if (!TEXT_PATHS.includes(path)) return null;
  const k = key(lang, path);
  if (!ready.has(k)) ready.set(k, (await files[k]()).default);
  return ready.get(k)!;
}

export const loadTextOf = (pathname: string) => {
  const { lang, path } = splitPath(pathname);
  return loadText(lang, path);
};

export const textNow = (lang: Lang, path: string): Text | undefined => ready.get(key(lang, path));

/** Цены и сроки, которые можно вставить в любой текст. */
export function facts(t: Dict): Record<string, string> {
  const all: Record<string, string> = {};
  for (const s of SERVICES) {
    all[s.id] = money(s.usd);
    all[`${s.id}Term`] = s.term ? durationFrom(t, s.term) : t.services.onRequest;
  }
  return all;
}

export const filled = (t: Dict, text: string) => fill(text, facts(t));

/** Тот же текст без разметки: для поисковиков, описаний и llms.txt. */
export const plain = (t: Dict, text: string) =>
  filled(t, text)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '');
