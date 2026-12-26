import type { CaseId } from './cases';
import type { ServiceId } from './pricing';

/**
 * Страницы отдельных услуг и гайдов. Здесь только адреса и связи между ними,
 * сами тексты лежат по языкам в src/content/{ru,uz,en}/<адрес>.ts
 */
export type OfferId = 'software' | 'crm' | 'mvp' | 'online-store' | 'corporate-website' | 'landing' | 'telegram-bot';
export type GuideId =
  'website-cost' | 'choose-developer' | 'online-payments' | 'bot-or-website' | 'custom-or-crm' | 'project-brief';
export type PageId = OfferId | GuideId;

export interface Offer {
  id: OfferId;
  /** Строка прайса, из которой берутся цена и срок. */
  kind: ServiceId;
  /** Проекты, на которых эту услугу видно вживую: они же горят в диске на странице. */
  cases: CaseId[];
  guides: GuideId[];
}

export const OFFERS: Offer[] = [
  { id: 'software', kind: 'webapp', cases: ['pitstop', 'bekhzod', 'medicare'], guides: ['custom-or-crm', 'project-brief'] },
  { id: 'crm', kind: 'webapp', cases: ['pitstop', 'bekhzod'], guides: ['custom-or-crm', 'choose-developer'] },
  { id: 'mvp', kind: 'webapp', cases: ['bekhzod', 'pitstop'], guides: ['project-brief', 'choose-developer'] },
  { id: 'online-store', kind: 'shop', cases: ['medicare', 'manaku', 'mazzo'], guides: ['online-payments', 'website-cost'] },
  {
    id: 'corporate-website',
    kind: 'corporate',
    cases: ['karolina', 'ecolife', 'essenza'],
    guides: ['website-cost', 'project-brief'],
  },
  { id: 'landing', kind: 'landing', cases: ['modulbino', 'luxlight'], guides: ['website-cost', 'bot-or-website'] },
  { id: 'telegram-bot', kind: 'bot', cases: ['manaku'], guides: ['bot-or-website', 'online-payments'] },
];

export interface Guide {
  id: GuideId;
  published: string;
  /** Когда текст проверяли в последний раз. Поменяли факты, поменяйте и дату. */
  updated: string;
  offers: OfferId[];
}

export const GUIDES: Guide[] = [
  {
    id: 'website-cost',
    published: '2026-12-26',
    updated: '2026-12-26',
    offers: ['landing', 'corporate-website', 'online-store'],
  },
  { id: 'choose-developer', published: '2026-12-26', updated: '2026-12-26', offers: ['software', 'mvp'] },
  { id: 'online-payments', published: '2026-12-26', updated: '2026-12-26', offers: ['online-store', 'telegram-bot'] },
  { id: 'bot-or-website', published: '2026-12-26', updated: '2026-12-26', offers: ['telegram-bot', 'landing', 'software'] },
  { id: 'custom-or-crm', published: '2026-12-26', updated: '2026-12-26', offers: ['crm', 'software'] },
  { id: 'project-brief', published: '2026-12-26', updated: '2026-12-26', offers: ['mvp', 'software'] },
];

export const offerById = (id: string | undefined) => OFFERS.find(o => o.id === id);
export const guideById = (id: string | undefined) => GUIDES.find(g => g.id === id);
export const pathOf = (id: PageId) => `/${offerById(id) ? 'services' : 'guides'}/${id}`;
