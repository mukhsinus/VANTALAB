/**
 * Приводит контакт к виду, по которому можно ответить: `+998901234567`, `@username` или почта.
 * Возвращает null, если ответить по нему нельзя.
 */
export function normalizeContact(raw: string): string | null {
  const s = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s)) return s.toLowerCase();

  const link = s.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/(\w+)/i);
  const nick = (link?.[1] ?? s).replace(/^@/, '');
  if (/^[a-z]\w{3,31}$/i.test(nick)) return `@${nick}`;

  if (!/^\+?[\d\s().-]+$/.test(s)) return null;
  const d = s.replace(/\D/g, '');
  if (s.startsWith('+')) return d.length >= 9 && d.length <= 15 ? `+${d}` : null;
  // 90 123 45 67 → местный узбекский номер; 8 9xx … → привычная запись российского.
  if (d.length === 9) return `+998${d}`;
  if (d.length === 11 && d.startsWith('8')) return `+7${d.slice(1)}`;
  return d.length >= 11 && d.length <= 15 ? `+${d}` : null;
}
