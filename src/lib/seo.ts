import { LANGS, localize, type Dict, type Lang } from '@/i18n';
import { fill, money } from '@/i18n/format';
import { caseById, CASES } from '@/data/cases';
import { SERVICES } from '@/data/pricing';
import { SITE, telegramLink } from '@/data/site';

export interface Meta {
  title: string;
  description: string;
  type: 'website' | 'article';
  /** Картинка для превью ссылки: в Telegram её видят раньше, чем сам сайт. */
  image: string;
  noindex?: boolean;
  jsonLd: object[];
}

interface Ctx {
  lang: Lang;
  path: string;
  t: Dict;
}

/** Все адреса сайта без языкового префикса. По этому списку собираются страницы и sitemap. */
export const PATHS = ['/', '/services', '/portfolio', ...CASES.map(c => `/portfolio/${c.id}`), '/contact'];

export const absolute = (lang: Lang, path: string) => {
  const p = localize(lang, path);
  return `${SITE.origin}${p === '/' ? '/' : p}`;
};

const cover = (lang: Lang) => `/og/${lang}.jpg`;

function organization(t: Dict, lang: Lang) {
  return {
    '@type': 'ProfessionalService',
    '@id': `${SITE.origin}/#organization`,
    name: 'VANTA LAB',
    alternateName: ['ВАНТА ЛАБ', 'VANTA LAB LLC'],
    url: SITE.origin,
    logo: { '@type': 'ImageObject', url: `${SITE.origin}/icon-512.png`, width: 512, height: 512 },
    image: `${SITE.origin}${cover(lang)}`,
    description: t.seo.home.description,
    telephone: SITE.phone,
    email: SITE.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Tashkent', addressCountry: 'UZ' },
    geo: { '@type': 'GeoCoordinates', latitude: 41.2995, longitude: 69.2401 },
    areaServed: 'UZ',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      url: telegramLink(),
      telephone: SITE.phone,
      availableLanguage: ['Russian', 'Uzbek', 'English'],
    },
    sameAs: [telegramLink()],
    priceRange: `${money(Math.min(...SERVICES.map(s => s.usd)))}+`,
  };
}

function offers(t: Dict) {
  return {
    '@type': 'OfferCatalog',
    name: t.services.title,
    itemListElement: SERVICES.map(s => ({
      '@type': 'Offer',
      priceSpecification: { '@type': 'PriceSpecification', minPrice: s.usd, priceCurrency: 'USD' },
      itemOffered: { '@type': 'Service', name: t.services.items[s.id].name, description: t.services.items[s.id].text },
    })),
  };
}

export function faqAnswers(t: Dict) {
  const prices = Object.fromEntries(SERVICES.map(s => [s.id, money(s.usd)]));
  return t.faq.items.map(i => ({ q: i.q, a: fill(i.a, prices) }));
}

const faq = (t: Dict) => ({
  '@type': 'FAQPage',
  mainEntity: faqAnswers(t).map(i => ({
    '@type': 'Question',
    name: i.q,
    acceptedAnswer: { '@type': 'Answer', text: i.a },
  })),
});

const crumbs = (lang: Lang, items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absolute(lang, path),
  })),
});

export function pageMeta({ lang, path, t }: Ctx): Meta {
  const home: [string, string] = [t.nav.home, '/'];
  const image = cover(lang);
  if (path === '/')
    return {
      ...t.seo.home,
      type: 'website',
      image,
      jsonLd: [
        { ...organization(t, lang), hasOfferCatalog: offers(t) },
        {
          '@type': 'WebSite',
          '@id': `${SITE.origin}/#website`,
          url: SITE.origin,
          name: 'VANTA LAB',
          publisher: { '@id': `${SITE.origin}/#organization` },
          inLanguage: LANGS,
        },
        faq(t),
      ],
    };
  if (path === '/services')
    return {
      ...t.seo.services,
      type: 'website',
      image,
      jsonLd: [{ ...organization(t, lang), hasOfferCatalog: offers(t) }, crumbs(lang, [home, [t.nav.services, path]])],
    };
  if (path === '/portfolio')
    return { ...t.seo.portfolio, type: 'website', image, jsonLd: [crumbs(lang, [home, [t.nav.work, path]])] };
  if (path === '/contact')
    return { ...t.seo.contact, type: 'website', image, jsonLd: [organization(t, lang), crumbs(lang, [home, [t.nav.contact, path]])] };

  const item = path.startsWith('/portfolio/') ? caseById(path.slice('/portfolio/'.length)) : undefined;
  if (item)
    return {
      title: `${item.name} — ${t.kinds[item.kind].toLowerCase()}, ${t.seo.caseSuffix}`,
      description: `${item.line[lang]} ${item.built[lang]}`,
      type: 'article',
      image: `/og/${item.id}.jpg`,
      jsonLd: [
        {
          '@type': 'CreativeWork',
          name: item.name,
          description: item.built[lang],
          url: absolute(lang, path),
          sameAs: item.url,
          inLanguage: lang,
          creator: { '@id': `${SITE.origin}/#organization` },
        },
        crumbs(lang, [home, [t.nav.work, '/portfolio'], [item.name, path]]),
      ],
    };
  return { title: t.seo.notFound, description: t.notFound.text, type: 'website', image, noindex: true, jsonLd: [] };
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
