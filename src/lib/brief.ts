import { useSyncExternalStore } from 'react';
import type { Dict } from '@/i18n';
import { durationFrom, inline, priceFrom } from '@/i18n/format';
import { caseById, type CaseId } from '@/data/cases';
import { service, type FeatureId, type HaveId, type KindChoice, type ServiceId, type WhenId } from '@/data/pricing';

/** Что человек отметил в расчёте. Живёт поверх страниц: из кейса можно прийти уже с заполненным расчётом. */
export interface Brief {
  kind: KindChoice | null;
  features: FeatureId[];
  have: HaveId[];
  when: WhenId | null;
  like: CaseId | null;
}

const EMPTY: Brief = { kind: null, features: [], have: [], when: null, like: null };
let brief = EMPTY;
const subs = new Set<() => void>();

export function setBrief(patch: Partial<Brief>) {
  brief = { ...brief, ...patch };
  subs.forEach(fn => fn());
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

export const isEmpty = (b: Brief) => !b.kind && !b.features.length && !b.have.length && !b.when && !b.like;

export function presetFrom(id: CaseId) {
  const c = caseById(id);
  if (c) setBrief({ kind: c.preset.kind, features: c.preset.features, like: id });
}

/** Строки сообщения. Каждая появляется в чате отдельно, поэтому это список, а не один текст. */
export function composeBrief(t: Dict, b: Brief): string[] {
  if (isEmpty(b)) return [];
  const m = t.estimate.msg;
  const put = (template: string, value: string) => template.replace('{x}', value);
  const list = (items: string[]) => items.map(inline).join(', ');
  const lines = [m.hello];
  if (b.kind === 'help') lines.push(m.help);
  else if (b.kind) lines.push(put(m.need, inline(t.services.items[b.kind].name)));
  if (b.like) lines.push(put(m.like, caseById(b.like)!.name));
  if (b.features.length) lines.push(put(m.inside, list(b.features.map(f => t.estimate.featureItems[f]))));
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
