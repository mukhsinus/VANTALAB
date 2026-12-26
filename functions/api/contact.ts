/**
 * POST /api/contact — принимает заявку с сайта и доставляет её студии.
 *
 * 1. Прямо в Telegram, если в настройках Cloudflare Pages заданы TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID.
 * 2. Иначе (или если Telegram не ответил) через прежний Google Apps Script.
 *
 * Успех возвращается, только когда доставку подтвердил хотя бы один канал: иначе сайт
 * честно покажет посетителю ошибку и предложит отправить тот же текст в Telegram одним нажатием.
 */
import { normalizeContact } from '../../src/lib/contact';

export interface Env {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  /** Другой адрес Apps Script, если его перевыпустят. */
  LEAD_WEBHOOK_URL?: string;
}

const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzR0eBT5AhuMsSFQ-9BDWIQJS3PlZrrYg_PhyDQRRkRg6euhytM1DZLz2jPHJAZ0T6e/exec';

const MAX_BODY = 16_000;
const LIMITS = { name: 100, who: 60, when: 60, message: 1000, brief: 2000, page: 300 };

const reply = (status: number, body: { status: 'success' | 'error'; message?: string }) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

type Lead = Record<keyof typeof LIMITS, string> & { contact: string; lang: string; more: boolean };

function read(raw: Record<string, unknown>): Lead | null {
  const text = (key: string, max: number) => (typeof raw[key] === 'string' ? (raw[key] as string).trim().slice(0, max) : '');
  const contact = normalizeContact(text('contact', 120));
  if (!contact) return null;
  const lang = text('lang', 2);
  return {
    contact,
    lang: ['ru', 'uz', 'en'].includes(lang) ? lang : 'ru',
    name: text('name', LIMITS.name),
    who: text('who', LIMITS.who),
    when: text('when', LIMITS.when),
    message: text('message', LIMITS.message),
    brief: text('brief', LIMITS.brief),
    page: text('page', LIMITS.page),
    more: raw.more === true,
  };
}

/** Человек сначала оставил номер, а потом дописал подробности: это не новая заявка. */
const title = (l: Lead) => (l.more ? 'Дополнение к заявке' : 'Заявка с сайта');

/** Всё, кроме имени и контакта: их каналы показывают отдельно. */
function details(l: Lead): string {
  return [
    l.who && `Кого не хватает: ${l.who}`,
    l.when && `Запуск: ${l.when}`,
    l.message && `Сообщение: ${l.message}`,
    l.brief && `Расчёт:\n${l.brief}`,
    `Язык: ${l.lang}`,
    l.page && `Страница: ${l.page}`,
  ]
    .filter(Boolean)
    .join('\n');
}

async function toTelegram(l: Lead, env: Env): Promise<boolean> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text: [title(l), `Контакт: ${l.contact}`, l.name && `Имя: ${l.name}`, details(l)].filter(Boolean).join('\n'),
      link_preview_options: { is_disabled: true },
    }),
    signal: AbortSignal.timeout(4_000),
  });
  const data = (await res.json()) as { ok?: boolean };
  return res.ok && data.ok === true;
}

/** Скрипт ждёт поля прежней формы, поэтому контакт едет в поле email. */
async function toScript(l: Lead, env: Env): Promise<boolean> {
  const res = await fetch(env.LEAD_WEBHOOK_URL || SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      name: l.name || 'Не указано',
      email: l.contact,
      message: l.more ? `${title(l)}\n${details(l)}` : details(l),
    }).toString(),
    signal: AbortSignal.timeout(7_000),
  });
  const data = (await res.json()) as { status?: string };
  return res.ok && data.status === 'success';
}

export async function onRequest({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (request.method !== 'POST') return reply(405, { status: 'error', message: 'POST only' });

  // Заявки принимаем только со своих страниц.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403, { status: 'error', message: 'Wrong origin' });

  let raw: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > MAX_BODY) return reply(413, { status: 'error', message: 'Too long' });
    raw = JSON.parse(body);
    if (!raw || typeof raw !== 'object') throw new Error('not an object');
  } catch {
    return reply(400, { status: 'error', message: 'Bad request' });
  }

  // Скрытое поле заполняют только боты: отвечаем как обычно, но никуда не пересылаем.
  if (raw.trap) return reply(200, { status: 'success' });

  const lead = read(raw);
  if (!lead) return reply(422, { status: 'error', message: 'No contact' });

  for (const send of [toTelegram, toScript]) {
    try {
      if (await send(lead, env ?? {})) return reply(200, { status: 'success' });
    } catch (e) {
      // Только имя канала и причина: токен и данные клиента в журнал не попадают.
      console.error(`lead: ${send.name} failed`, e instanceof Error ? e.name : 'unknown');
    }
  }
  return reply(502, { status: 'error', message: 'Not delivered' });
}
