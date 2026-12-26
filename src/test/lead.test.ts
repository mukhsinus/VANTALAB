import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequest, type Env } from '../../functions/api/contact';
import { isLocal, normalizeContact, showContact } from '@/lib/contact';
import { leadText } from '@/lib/lead';

describe('normalizeContact', () => {
  it.each([
    ['90 123 45 67', '+998901234567'],
    ['+998 (90) 123-45-67', '+998901234567'],
    ['998901234567', '+998901234567'],
    ['8 912 345 67 89', '+79123456789'],
    ['8 90 123 45 67', '+998901234567'],
    ['+7 912 345-67-89', '+79123456789'],
    ['@some_user', '@some_user'],
    ['some_user', '@some_user'],
    ['https://t.me/some_user', '@some_user'],
    ['Name@Mail.uz', 'name@mail.uz'],
  ])('%s → %s', (raw, clean) => expect(normalizeContact(raw)).toBe(clean));

  it.each(['', 'hi', '12345', 'позвоните мне', '@', 'name@mail'])('refuses "%s"', raw =>
    expect(normalizeContact(raw)).toBeNull(),
  );
});

describe('showContact', () => {
  it.each([
    ['901234567', '90 123 45 67'],
    ['9012', '90 12'],
    ['+998901234567', '90 123 45 67'],
    ['998901234567', '90 123 45 67'],
    ['+998 (90) 123-45-67', '90 123 45 67'],
    ['+79123456789', '+79123456789'],
    ['+9', '+9'],
    ['@some_user', '@some_user'],
    ['', ''],
  ])('%s is shown as "%s"', (raw, shown) => expect(showContact(raw)).toBe(shown));

  it('never changes who will be answered', () => {
    for (const raw of ['901234567', '+998901234567', '998 90 123 45 67', '+7 912 345-67-89', '@some_user', 'name@mail.uz'])
      expect(normalizeContact(showContact(raw))).toBe(normalizeContact(raw));
  });

  it('shows the country code only next to a local number', () => {
    expect(['', '90 123 45 67', '+7912', '@nick'].map(isLocal)).toEqual([true, true, false, false]);
  });
});

it('leadText keeps everything the visitor wrote', () => {
  expect(leadText({ contact: '@nick', who: 'Гостей', when: 'В течение месяца', message: 'Кафе', lang: 'ru' })).toBe(
    'Гостей\nВ течение месяца\nКафе\n@nick',
  );
});

describe('POST /api/contact', () => {
  afterEach(() => vi.unstubAllGlobals());

  const post = (body: unknown, env: Env = {}, headers: Record<string, string> = {}) =>
    onRequest({
      env,
      request: new Request('https://vantalab.uz/api/contact', { method: 'POST', body: JSON.stringify(body), headers }),
    });
  const answers = (...list: (object | Error | string)[]) => {
    const mock = vi.fn(async (_url: string, _init: RequestInit) => {
      const next = list.shift();
      if (next instanceof Error) throw next;
      return new Response(typeof next === 'string' ? next : JSON.stringify(next));
    });
    vi.stubGlobal('fetch', mock);
    return mock;
  };
  const telegram: Env = { TELEGRAM_BOT_TOKEN: 'token', TELEGRAM_CHAT_ID: '42' };

  it('goes straight to Telegram when it is configured', async () => {
    const fetch = answers({ ok: true });
    const res = await post({ contact: '901234567', message: 'Кафе' }, telegram);
    expect(res.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(1);
    const sent = JSON.parse(String(fetch.mock.calls[0][1].body));
    expect(sent.chat_id).toBe('42');
    expect(sent.text).toContain('+998901234567');
    expect(sent.text).toMatch(/^Заявка с сайта/);
    expect(sent.text).toContain('Кафе');
  });

  it('tells an addition from a new request', async () => {
    const fetch = answers({ ok: true });
    await post({ contact: '901234567', when: 'В течение месяца', more: true }, telegram);
    const { text } = JSON.parse(String(fetch.mock.calls[0][1].body));
    expect(text).toMatch(/^Дополнение к заявке/);
    expect(text).toContain('Запуск: В течение месяца');
  });

  it('falls back to the script when Telegram refuses', async () => {
    const fetch = answers({ ok: false }, { status: 'success' });
    expect((await post({ contact: '@nick' }, telegram)).status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(new URLSearchParams(String(fetch.mock.calls[1][1].body)).get('email')).toBe('@nick');
  });

  it('never claims success when nothing was delivered', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    answers('<html>an error page</html>');
    const res = await post({ contact: '@nick' });
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ status: 'error' });
  });

  it('swallows bots, refuses empty contacts and other sites', async () => {
    const fetch = answers();
    expect((await post({ contact: '@nick', trap: 'spam' })).status).toBe(200);
    expect((await post({ contact: 'hi' })).status).toBe(422);
    expect((await post({ contact: '@nick' }, {}, { Origin: 'https://other.site' })).status).toBe(403);
    expect(fetch).not.toHaveBeenCalled();
  });
});
