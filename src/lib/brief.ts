import { useSyncExternalStore } from 'react';
import type { Dict } from '@/i18n';
import { durationFrom, inline, priceFrom } from '@/i18n/format';
import { caseById, type CaseId } from '@/data/cases';
import {
  FEATURES,
  HAVE,
  service,
  SERVICES,
  WHEN,
  type FeatureId,
  type HaveId,
  type KindChoice,
  type ServiceId,
  type WhenId,
} from '@/data/pricing';

/** Что человек отметил в расчёте. Живёт поверх страниц: из кейса можно прийти уже с заполненным расчётом. */
export interface Brief {
  /** Одна строка о деле, как её написал человек. */
  line: string;
  kind: KindChoice | null;
  features: FeatureId[];
  have: HaveId[];
  when: WhenId | null;
  like: CaseId | null;
  /** Цвета наброска, если их выбрали. null: те, что идут к делу. */
  colors: readonly string[] | null;
}

export const EMPTY: Brief = { line: '', kind: null, features: [], have: [], when: null, like: null, colors: null };

/** Расчёт хранится в браузере посетителя месяц: он вернётся, а его плитка в диске и ответы на месте. */
const KEY = 'vantalab-brief';
const MONTH = 30 * 24 * 3600e3;

export function readBrief(raw: string | null, now = Date.now()): Brief {
  try {
    const { at, ...b } = JSON.parse(raw ?? '');
    if (!(now - at < MONTH)) return EMPTY;
    // Список услуг мог измениться с прошлого раза: незнакомое молча пропускаем.
    const known = <T,>(list: readonly T[], v: unknown) => (Array.isArray(v) ? list.filter(x => v.includes(x)) : []);
    const one = <T,>(list: readonly T[], v: unknown) => list.find(x => x === v) ?? null;
    const hex = Array.isArray(b.colors) && b.colors.length === 5 && b.colors.every((c: unknown) => /^#[0-9a-f]{6}$/i.test(String(c)));
    return {
      line: typeof b.line === 'string' ? b.line.slice(0, 200) : '',
      kind: one<KindChoice>([...SERVICES.map(s => s.id), 'help'], b.kind),
      features: known(FEATURES, b.features),
      have: known(HAVE, b.have),
      when: one(WHEN, b.when),
      like: caseById(b.like)?.id ?? null,
      colors: hex ? b.colors : null,
    };
  } catch {
    return EMPTY;
  }
}

const load = () => {
  try {
    return readBrief(localStorage.getItem(KEY));
  } catch {
    return EMPTY;
  }
};
let brief = typeof window === 'undefined' ? EMPTY : load();
let saving = 0;
const subs = new Set<() => void>();

export function setBrief(patch: Partial<Brief>) {
  brief = { ...brief, ...patch };
  subs.forEach(fn => fn());
  if (typeof window === 'undefined') return;
  clearTimeout(saving);
  saving = window.setTimeout(() => {
    try {
      if (isEmpty(brief)) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, JSON.stringify({ ...brief, at: Date.now() }));
    } catch {
      // Частный режим или память закончилась: расчёт просто живёт до закрытия вкладки.
    }
  }, 400);
}

export function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter(x => x !== item) : [...list, item];
}

export function useBrief(): Brief {
  return useSyncExternalStore(
    fn => {
      subs.add(fn);
      return () => void subs.delete(fn);
    },
    () => brief,
    () => EMPTY,
  );
}

export const isEmpty = (b: Brief) => !b.line.trim() && !b.kind && !b.features.length && !b.have.length && !b.when && !b.like;

export function presetFrom(id: CaseId) {
  const c = caseById(id);
  if (c) setBrief({ kind: c.preset.kind, features: c.preset.features, like: id });
}

/** Строки сообщения. Каждая появляется в чате отдельно, поэтому это список, а не один текст. */
export function composeBrief(t: Dict, b: Brief): string[] {
  if (isEmpty(b)) return [];
  const m = t.estimate.msg;
  const put = (template: string, value: string) => template.replace('{x}', () => value);
  const list = (items: string[]) => items.map(inline).join(', ');
  const lines = [m.hello];
  const about = b.line.trim().replace(/[\s.]+$/, '');
  if (about) lines.push(put(m.about, about));
  if (b.kind === 'help') lines.push(m.help);
  else if (b.kind) lines.push(put(m.need, inline(t.services.items[b.kind].name)));
  if (b.like) lines.push(put(m.like, caseById(b.like)!.name));
  if (b.features.length) lines.push(put(m.inside, list(b.features.map(f => t.estimate.featureItems[f]))));
  if (b.colors) lines.push(put(m.colors, `${b.colors[0]}, ${b.colors[2]}`));
  if (b.have.includes('none')) lines.push(m.nothing);
  else if (b.have.length) lines.push(put(m.have, list(b.have.map(h => t.estimate.haveItems[h]))));
  if (b.when) lines.push(put(m.when, inline(t.estimate.whenItems[b.when])));
  if (b.kind && b.kind !== 'help') lines.push(put(m.price, priceFrom(t, service(b.kind).usd)));
  return lines;
}

export function termText(t: Dict, kind: ServiceId): string {
  const { term } = service(kind);
  return term ? durationFrom(t, term) : t.services.onRequest;
}
