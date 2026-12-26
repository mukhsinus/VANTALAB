import { loadDict } from '@/i18n';
import { duration, priceFrom } from '@/i18n/format';
import { loadText, plain } from '@/content';
import { CASES } from '@/data/cases';
import { GUIDES, OFFERS, pathOf } from '@/data/pages';
import { service, SERVICES } from '@/data/pricing';
import { termText } from './brief';
import { absolute } from './seo';

/**
 * /llms.txt: весь сайт на одной странице простого текста, для ИИ-помощников, которые его читают (https://llmstxt.org).
 * Собирается из тех же данных, что и страницы, поэтому не устаревает отдельно от них.
 */
export async function llms(): Promise<string> {
  const t = await loadDict('en');
  const clean = (s: string) => s.replace(/\u00a0/g, ' ');
  const about = await loadText('en', '/about');
  const link = (name: string, path: string, note: string) => `- [${name}](${absolute('en', path)}): ${clean(note)}`;
  const lead = async (path: string) => plain(t, (await loadText('en', path))!.lead);
  const facts = about?.type === 'about' ? about.facts.map(([k, v]) => `- ${k}: ${clean(plain(t, v))}`) : [];
  return [
    '# VANTA LAB',
    '',
    `> ${clean(plain(t, t.seo.who))}`,
    '',
    ...facts,
    '',
    '## Prices',
    '',
    ...SERVICES.map(s => `- ${t.services.items[s.id].name}: ${clean(priceFrom(t, s.usd))}, ${clean(termText(t, s.id))}`),
    '',
    '## Services',
    '',
    ...(await Promise.all(
      OFFERS.map(async o =>
        link(t.pages[o.id], pathOf(o.id), `${await lead(pathOf(o.id))} Price ${priceFrom(t, service(o.kind).usd)}.`),
      ),
    )),
    '',
    '## Projects anyone can open',
    '',
    ...CASES.map(c =>
      link(
        c.name,
        `/portfolio/${c.id}`,
        `${t.kinds[c.kind]}, ${duration(t, c.term)}. ${c.line.en} Live at ${c.url} (${c.stack.join(', ')}).`,
      ),
    ),
    '',
    '## Guides',
    '',
    ...(await Promise.all(GUIDES.map(async g => link(t.pages[g.id], pathOf(g.id), await lead(pathOf(g.id)))))),
    '',
    '## Contact',
    '',
    link(t.nav.contact, '/contact', plain(t, t.seo.contact.description)),
    '',
    '## Other languages',
    '',
    `- Russian: ${absolute('ru', '/')}`,
    `- Uzbek: ${absolute('uz', '/')}`,
    '',
  ].join('\n');
}
