import type { Dict } from './ru';

export type Unit = 'hour' | 'day' | 'week' | 'month';
export interface Duration {
  n: number;
  unit: Unit;
}

const FROM_KEY = { hour: 'fromHour', day: 'fromDay', week: 'fromWeek', month: 'fromMonth' } as const;

/** Slavic plural index; English and Uzbek dictionaries repeat the form where it does not change. */
export function plural(n: number): 0 | 1 | 2 {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return 0;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 1;
  return 2;
}

export function duration(t: Dict, d: Duration): string {
  return `${d.n}\u00a0${t.units[d.unit][plural(d.n)]}`;
}

/** Uzbek puts "from" after the number: $80 dan, 24 soatdan. */
const isPostfix = (t: Dict) => t.services.from === 'dan';

/** «от 24 часов» / "from 24 hours" / "24 soatdan" */
export function durationFrom(t: Dict, d: Duration): string {
  const word = t.units[FROM_KEY[d.unit]][plural(d.n)];
  return isPostfix(t) ? `${d.n}\u00a0${word}` : `${t.services.from}\u00a0${d.n}\u00a0${word}`;
}

export function money(usd: number): string {
  return `$${String(usd).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}`;
}

/** «от $80» / "from $80" / "$80 dan" */
export function priceFrom(t: Dict, usd: number): string {
  const { from } = t.services;
  return isPostfix(t) ? `${money(usd)}\u00a0${from}` : `${from}\u00a0${money(usd)}`;
}

export function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}

/** Lower-cases the first letter so labels can sit inside a sentence, but leaves CRM and Telegram alone. */
export function inline(label: string): string {
  const first = label.charAt(0);
  const second = label.charAt(1);
  const acronym = second !== second.toLowerCase();
  return acronym || /^(Telegram|WhatsApp)/.test(label) ? label : first.toLowerCase() + label.slice(1);
}

/** «26 декабря 2026» / "26 December 2026" / «2026-yil 26-dekabr». Browsers do not agree on Uzbek dates, so the words are ours. */
export function dateText(t: Dict, iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return fill(t.guides.date, { d: String(d), m: t.guides.months[m - 1], y: String(y) });
}
