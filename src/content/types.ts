/**
 * Тексты страниц. Внутри строк работает короткая разметка:
 *   [слова](/services/crm)  ссылка: на свою страницу без языка в адресе, на чужую целиком
 *   **слова**               важное
 *   {landing} {landingTerm} цена и срок из src/data/pricing.ts, чтобы они нигде не разошлись
 */
export type Block =
  | string
  | { list: string[] }
  | { steps: string[] }
  /** Первая строка таблицы: заголовки. */
  | { table: string[][] }
  | { note: string }
  /** Готовый текст с кнопкой «Скопировать». */
  | { copy: string };

export interface Part {
  /** Якорь: на него ведут содержание и ссылки извне. */
  id: string;
  title: string;
  body: Block[];
}

export interface Answer {
  q: string;
  a: string;
}

interface Head {
  /** Заголовок страницы. */
  title: string;
  /** Первые слова под ним: сразу ответ, без вступления. */
  lead: string;
  seo: { title: string; description: string };
}

export interface OfferText extends Head {
  type: 'offer';
  /** Как это выглядит сейчас и что будет вместо этого. */
  before: { title: string; items: string[]; after: string; text: string };
  /** Строка для живого наброска: её разбирает src/mini. */
  demo: string;
  inside: { title: string; items: [string, string][] };
  works: string;
  price: { title: string; text: string; items: [string, string][] };
  faq: Answer[];
}

export interface GuideText extends Head {
  type: 'guide';
  parts: Part[];
  faq?: Answer[];
  sources?: [string, string][];
}

export interface AboutText extends Head {
  type: 'about';
  facts: [string, string][];
  values: { title: string; items: [string, string][] };
  fit: { title: string; yes: [string, string[]]; no: [string, string[]] };
}

export interface GuidesText extends Head {
  type: 'guides';
  /** Короткий ответ каждого гайда для списка. */
  items: Record<string, string>;
}

export type Text = OfferText | GuideText | AboutText | GuidesText;
