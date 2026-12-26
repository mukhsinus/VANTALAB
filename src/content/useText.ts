import { useLang } from '@/i18n';
import { loadText, textNow } from '.';
import type { Text } from './types';

/** Текст текущей страницы. Обычно он уже скачан до перехода; если нет, ждёт вместе со страницей. */
export function useText<K extends Text['type']>(type: K): Extract<Text, { type: K }> {
  const { lang, path } = useLang();
  const text = textNow(lang, path);
  if (!text) throw loadText(lang, path);
  if (text.type !== type) throw new Error(`content: ${path} is not "${type}"`);
  return text as Extract<Text, { type: K }>;
}
