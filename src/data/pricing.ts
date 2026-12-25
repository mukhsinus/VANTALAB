import type { Duration } from '@/i18n/format';

/**
 * Стартовые цены и сроки. Это единственное место, где их нужно менять:
 * отсюда их берут главная, страница услуг, расчёт, ответы на вопросы и разметка для поисковиков.
 *
 * `usd`  — цена «от», в долларах.
 * `term` — срок «от». null означает «назовём после брифа».
 */
export type ServiceId = 'landing' | 'corporate' | 'shop' | 'webapp' | 'bot';
/** «Пока не знаю» — тоже ответ: такой человек нуждается в нас больше остальных. */
export type KindChoice = ServiceId | 'help';

export interface Service {
  id: ServiceId;
  usd: number;
  term: Duration | null;
}

export const SERVICES: Service[] = [
  { id: 'landing', usd: 80, term: { n: 24, unit: 'hour' } },
  { id: 'corporate', usd: 300, term: { n: 72, unit: 'hour' } },
  { id: 'shop', usd: 800, term: { n: 3, unit: 'week' } },
  { id: 'webapp', usd: 1500, term: { n: 1, unit: 'week' } },
  { id: 'bot', usd: 50, term: null },
];

export const service = (id: ServiceId): Service => SERVICES.find(s => s.id === id)!;

export type FeatureId = 'catalog' | 'pay' | 'booking' | 'tg' | 'crm' | 'account' | 'admin' | 'langs' | 'motion';
export const FEATURES: FeatureId[] = ['catalog', 'pay', 'booking', 'tg', 'crm', 'account', 'admin', 'langs', 'motion'];

export type HaveId = 'logo' | 'texts' | 'photos' | 'domain' | 'old' | 'none';
export const HAVE: HaveId[] = ['logo', 'texts', 'photos', 'domain', 'old', 'none'];

export type WhenId = 'asap' | 'month' | 'later' | 'price';
export const WHEN: WhenId[] = ['asap', 'month', 'later', 'price'];

/**
 * Оплата и личный кабинет входят в более крупный пакет.
 * Если их отметили у лендинга, честнее сразу показать цену этого пакета.
 */
export function betterFit(kind: KindChoice | null, features: FeatureId[]): ServiceId | null {
  if (kind !== 'landing' && kind !== 'corporate') return null;
  if (features.includes('pay')) return 'shop';
  if (features.includes('account')) return 'webapp';
  return null;
}
