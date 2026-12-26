import { LANGS, localize, type Dict, type Lang } from '@/i18n';
import { plain, TEXT_PATHS } from '@/content';
import type { Text } from '@/content/types';
import { caseById, CASES } from '@/data/cases';
import { SITE } from '@/data/site';

export interface Meta {
  title: string;
  description: string;
  type: 'website' | 'article';
  /** Картинка для превью ссылки: в Telegram её видят раньше, чем сам сайт. */
  image: string;
  noindex?: boolean;
}

export interface Ctx {
  lang: Lang;
  path: string;
  t: Dict;
  /** Текст страницы из src/content, если он у неё есть. */
  text?: Text | null;
}

/** Все адреса сайта без языкового префикса. По этому списку собираются страницы, sitemap и llms.txt. */
export const PATHS = ['/', '/services', '/portfolio', ...CASES.map(c => `/portfolio/${c.id}`), '/contact', ...TEXT_PATHS];

export const absolute = (lang: Lang, path: string) => {
  const p = localize(lang, path);
  return `${SITE.origin}${p === '/' ? '/' : p}`;
};

export const cover = (lang: Lang) => `/og/${lang}.jpg`;

/** Поиск показывает около 160 знаков, поэтому длинное описание заканчиваем сами: на целом предложении. */
const short = (text: string) =>
  text
    .replace(/([.!?]) /g, '$1\n')
    .split('\n')
    .reduce((all, next) => (all.length + next.length < 165 ? `${all} ${next}` : all));

export function pageMeta({ lang, path, t, text }: Ctx): Meta {
  const image = cover(lang);
  const own = { '/': t.seo.home, '/services': t.seo.services, '/portfolio': t.seo.portfolio, '/contact': t.seo.contact }[path];
  if (own) return { title: plain(t, own.title), description: short(plain(t, own.description)), type: 'website', image };
  if (text)
    return {
      title: plain(t, text.seo.title),
      description: short(plain(t, text.seo.description)),
      type: text.type === 'guide' ? 'article' : 'website',
      image,
    };
  const item = path.startsWith('/portfolio/') ? caseById(path.slice('/portfolio/'.length)) : undefined;
  if (item)
    return {
      title: `${item.name} — ${t.kinds[item.kind].toLowerCase()}, ${t.seo.caseSuffix}`,
      description: short(`${item.line[lang]} ${item.built[lang]}`),
      type: 'article',
      image: `/og/${item.id}.jpg`,
    };
  return { title: t.seo.notFound, description: t.notFound.text, type: 'website', image, noindex: true };
}

type Tag = ['title', string] | ['meta', 'name' | 'property', string, string] | ['link', string, string | null, string];

/** One description of <head>, used by the prerender to print tags and by the browser to update them. */
export function headTags(m: Meta, lang: Lang, path: string): Tag[] {
  const url = absolute(lang, path);
  const tags: Tag[] = [
    ['title', m.title],
    ['meta', 'name', 'description', m.description],
    ['meta', 'name', 'robots', m.noindex ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'],
    ['meta', 'property', 'og:type', m.type],
    ['meta', 'property', 'og:site_name', 'VANTA LAB'],
    ['meta', 'property', 'og:title', m.title],
    ['meta', 'property', 'og:description', m.description],
    ['meta', 'property', 'og:url', url],
    ['meta', 'property', 'og:image', `${SITE.origin}${m.image}`],
    ['meta', 'property', 'og:image:width', '1200'],
    ['meta', 'property', 'og:image:height', '630'],
    ['meta', 'property', 'og:locale', { ru: 'ru_RU', uz: 'uz_UZ', en: 'en_US' }[lang]],
    ['meta', 'name', 'twitter:card', 'summary_large_image'],
  ];
  if (!m.noindex) {
    tags.push(['link', 'canonical', null, url]);
    LANGS.forEach(l => tags.push(['link', 'alternate', l, absolute(l, path)]));
    tags.push(['link', 'alternate', 'x-default', absolute('ru', path)]);
  }
  return tags;
}

export function applyMeta(m: Meta, lang: Lang, path: string) {
  const head = document.head;
  head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(l => l.remove());
  for (const tag of headTags(m, lang, path)) {
    if (tag[0] === 'title') document.title = tag[1];
    else if (tag[0] === 'meta') {
      const [, attr, key, content] = tag;
      let el = head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        head.appendChild(el);
      }
      el.setAttribute('content', content);
    } else {
      const [, rel, hreflang, href] = tag;
      const el = document.createElement('link');
      el.rel = rel;
      if (hreflang) el.hreflang = hreflang;
      el.href = href;
      head.appendChild(el);
    }
  }
}
