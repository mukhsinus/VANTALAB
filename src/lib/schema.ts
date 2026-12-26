import { LANGS, type Dict, type Lang } from '@/i18n';
import { plain } from '@/content';
import type { Answer } from '@/content/types';
import { duration, money } from '@/i18n/format';
import { caseById, CASES } from '@/data/cases';
import { guideById, GUIDES, offerById, OFFERS, pathOf } from '@/data/pages';
import { service, SERVICES } from '@/data/pricing';
import { SITE, telegramLink } from '@/data/site';
import { absolute, cover, pageMeta, type Ctx } from './seo';

/**
 * Структурированные данные (JSON-LD). По ним поисковики и ИИ-помощники понимают, кто мы, что делаем и сколько это стоит.
 * Нужны только при сборке: в браузер посетителя этот файл не попадает.
 */
const ORG = { '@id': `${SITE.origin}/#organization` };
const WEB = { '@id': `${SITE.origin}/#website` };
const COUNTRY = { '@type': 'Country', name: 'Uzbekistan' };
/** Технологии, которые есть в кейсах. */
const STACK = [...new Set(CASES.flatMap(c => c.stack))];

const from = (usd: number) => ({ '@type': 'PriceSpecification', minPrice: usd, priceCurrency: 'USD' });

function organization(t: Dict, lang: Lang) {
  return {
    '@type': ['Organization', 'ProfessionalService'],
    ...ORG,
    name: 'VANTA LAB',
    legalName: 'VANTA LAB LLC',
    alternateName: ['VantaLab', 'Ванта Лаб', 'vantalab.uz'],
    url: SITE.origin,
    logo: { '@type': 'ImageObject', url: `${SITE.origin}/icon-512.png`, width: 512, height: 512 },
    image: `${SITE.origin}${cover(lang)}`,
    description: plain(t, t.seo.who),
    slogan: t.hero.title.join(' '),
    telephone: SITE.phone,
    email: SITE.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Tashkent', addressCountry: 'UZ' },
    areaServed: COUNTRY,
    knowsLanguage: LANGS,
    knowsAbout: [...OFFERS.map(o => t.pages[o.id]), ...STACK],
    numberOfEmployees: { '@type': 'QuantitativeValue', value: 2 },
    priceRange: `${money(Math.min(...SERVICES.map(s => s.usd))).replace(/\u00a0/g, '')}+`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      url: telegramLink(),
      telephone: SITE.phone,
      email: SITE.email,
      availableLanguage: LANGS,
    },
    sameAs: [telegramLink(), ...SITE.profiles],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t.services.title,
      itemListElement: OFFERS.map(o => ({
        '@type': 'Offer',
        priceSpecification: from(service(o.kind).usd),
        itemOffered: { '@type': 'Service', name: t.pages[o.id], url: absolute(lang, pathOf(o.id)) },
      })),
    },
  };
}

const website = () => ({
  '@type': 'WebSite',
  ...WEB,
  url: SITE.origin,
  name: 'VANTA LAB',
  publisher: ORG,
  inLanguage: LANGS,
});

const questions = (t: Dict, items: Answer[]) =>
  items.map(i => ({
    '@type': 'Question',
    name: plain(t, i.q),
    acceptedAnswer: { '@type': 'Answer', text: plain(t, i.a) },
  }));

const list = (items: object[]) => ({
  '@type': 'ItemList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
});

/** Граф страницы: сама страница, студия и то, о чём страница рассказывает. */
export function schema(ctx: Ctx): object[] {
  const { lang, path, t, text } = ctx;
  const meta = pageMeta(ctx);
  if (meta.noindex) return [];
  const url = absolute(lang, path);
  const at = (p: string) => absolute(lang, p);
  const offer = path.startsWith('/services/') ? offerById(path.split('/')[2]) : undefined;
  const guide = path.startsWith('/guides/') ? guideById(path.split('/')[2]) : undefined;
  const item = path.startsWith('/portfolio/') ? caseById(path.split('/')[2]) : undefined;

  const answers = path === '/' ? t.faq.items : text && 'faq' in text ? text.faq : undefined;
  const kind = { '/about': 'AboutPage', '/contact': 'ContactPage', '/guides': 'CollectionPage', '/portfolio': 'CollectionPage' }[
    path
  ];
  const work = (c: (typeof CASES)[number]) => ({
    '@type': 'CreativeWork',
    name: c.name,
    url: at(`/portfolio/${c.id}`),
    description: c.line[lang],
  });
  const main =
    path === '/about'
      ? ORG
      : path === '/services'
        ? list(
            OFFERS.map(o => ({
              '@type': 'Service',
              name: t.pages[o.id],
              url: at(pathOf(o.id)),
              offers: { '@type': 'Offer', priceSpecification: from(service(o.kind).usd) },
            })),
          )
        : path === '/portfolio'
          ? list(CASES.map(work))
          : path === '/guides'
            ? list(GUIDES.map(g => ({ '@type': 'Article', name: t.pages[g.id], url: at(pathOf(g.id)) })))
            : answers
              ? questions(t, answers)
              : undefined;

  const graph: object[] = [
    {
      '@type': answers ? ['WebPage', 'FAQPage'] : (kind ?? 'WebPage'),
      '@id': `${url}#page`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: lang,
      isPartOf: WEB,
      about: offer ? { '@id': `${url}#service` } : ORG,
      ...(main && { mainEntity: main }),
    },
    organization(t, lang),
    website(),
  ];

  if (offer && text) {
    const s = service(offer.kind);
    graph.push({
      '@type': 'Service',
      '@id': `${url}#service`,
      name: t.pages[offer.id],
      alternateName: text.title,
      description: plain(t, text.lead),
      url,
      provider: ORG,
      areaServed: COUNTRY,
      offers: { '@type': 'Offer', url, priceSpecification: from(s.usd) },
      ...(text.type === 'offer' && {
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: text.inside.title,
          itemListElement: text.inside.items.map(([name, about]) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name, description: plain(t, about) },
          })),
        },
      }),
    });
  }
  if (guide && text)
    graph.push({
      '@type': 'Article',
      headline: text.title,
      description: meta.description,
      image: `${SITE.origin}${meta.image}`,
      datePublished: guide.published,
      dateModified: guide.updated,
      author: ORG,
      publisher: ORG,
      inLanguage: lang,
      mainEntityOfPage: { '@id': `${url}#page` },
      ...(text.type === 'guide' && text.sources && { citation: text.sources.map(([, link]) => link) }),
    });
  if (item)
    graph.push({
      ...work(item),
      description: item.built[lang],
      image: `${SITE.origin}/og/${item.id}.jpg`,
      sameAs: item.url,
      inLanguage: lang,
      creator: ORG,
      keywords: [t.kinds[item.kind], ...item.stack],
      timeRequired: duration(t, item.term).replace(/\u00a0/g, ' '),
    });

  const parent: [string, string][] = offer
    ? [[t.nav.services, '/services']]
    : guide
      ? [[t.nav.guides, '/guides']]
      : item
        ? [[t.nav.work, '/portfolio']]
        : [];
  const own =
    offer || guide
      ? t.pages[(offer ?? guide)!.id]
      : (item?.name ??
        {
          '/services': t.nav.services,
          '/portfolio': t.nav.work,
          '/contact': t.nav.contact,
          '/about': t.nav.about,
          '/guides': t.nav.guides,
        }[path]);
  if (own)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [[t.nav.home, '/'], ...parent, [own, path]].map(([name, p], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: at(p),
      })),
    });
  return graph;
}
