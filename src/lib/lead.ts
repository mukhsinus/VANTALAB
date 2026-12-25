import type { Lang } from '@/i18n';

/** Заявка. Обязателен только контакт: всё остальное можно спросить в переписке. */
export interface Lead {
  contact: string;
  name?: string;
  who?: string;
  message?: string;
  brief?: string;
  lang: Lang;
  /** Скрытое поле: человек его не видит, а бот заполнит. */
  trap?: string;
}

/** Текст заявки одним сообщением: его же подставляем в Telegram, если форма не дошла. */
export function leadText(lead: Lead): string {
  return [lead.brief, lead.who, lead.message, [lead.name, lead.contact].filter(Boolean).join(', ')]
    .map(s => s?.trim())
    .filter(Boolean)
    .join('\n');
}

export async function sendLead(lead: Lead): Promise<boolean> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 12_000);
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, page: window.location.href }),
      signal: stop.signal,
    });
    const data = (await res.json()) as { status?: string };
    return res.ok && data.status === 'success';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
