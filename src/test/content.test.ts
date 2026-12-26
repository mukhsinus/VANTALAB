import { describe, expect, it } from 'vitest';
import { loadText, plain, TEXT_PATHS } from '@/content';
import type { Text } from '@/content/types';
import { CASES, DISC_ORDER, PROVEN } from '@/data/cases';
import { GUIDES, OFFERS, pathOf } from '@/data/pages';
import { betterFit, FEATURES, HAVE, SERVICES, WHEN } from '@/data/pricing';
import { deskShot, detailShot, phoneShot } from '@/data/shots';
import { LANGS, loadDict, localize, splitPath, type Dict, type Lang } from '@/i18n';
import { duration, plural } from '@/i18n/format';
import { composeBrief, EMPTY, readBrief } from '@/lib/brief';
import { lay } from '@/lib/flight';
import { llms } from '@/lib/llms';
import { schema } from '@/lib/schema';
import { headTags, pageMeta, PATHS } from '@/lib/seo';
import { applyLine, sketchOf } from '@/mini/sketch';

const dicts = Object.fromEntries(await Promise.all(LANGS.map(async l => [l, await loadDict(l)]))) as Record<Lang, Dict>;
const texts = Object.fromEntries(
  await Promise.all(
    LANGS.map(async l => [l, await Promise.all(TEXT_PATHS.map(async p => [p, (await loadText(l, p))!] as const))]),
  ),
) as Record<Lang, (readonly [string, Text])[]>;

/** The shape of a text: keys and list lengths, without the words themselves. */
const shape = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(shape)
    : v && typeof v === 'object'
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'id' ? x : shape(x)]))
      : typeof v;

describe('translations', () => {
  it.each(LANGS)('%s has every text of the Russian version', l => {
    const own = (d: Dict) => shape({ ...d, plurals: undefined });
    expect(own(dicts[l])).toEqual(own(dicts.ru));
    texts[l].forEach(([path, text], i) => expect(shape(text), `${l} ${path}`).toEqual(shape(texts.ru[i][1])));
  });
  it('keeps the visitor on the same page when the language changes', () => {
    for (const l of LANGS) for (const p of PATHS) expect(splitPath(localize(l, p))).toEqual({ lang: l, path: p });
  });
  it('declines Russian numerals', () => {
    expect([1, 2, 5, 11, 21, 22, 25, 111].map(plural)).toEqual([0, 1, 2, 2, 0, 1, 2, 2]);
    expect(duration(dicts.ru, { n: 24, unit: 'hour' })).toMatch(/24/);
  });
});

describe('estimate', () => {
  it('offers the package that really contains what was picked', () => {
    expect(betterFit('landing', ['pay'])).toBe('shop');
    expect(betterFit('corporate', ['account'])).toBe('webapp');
    expect(betterFit('landing', ['langs', 'motion'])).toBeNull();
    expect(betterFit('shop', ['pay', 'account'])).toBeNull();
  });
  it.each(LANGS)('writes a clean message in %s for any answer', l => {
    const t = dicts[l];
    expect(composeBrief(t, EMPTY)).toEqual([]);
    for (const kind of [...SERVICES.map(s => s.id), 'help' as const])
      for (const when of WHEN) {
        const text = composeBrief(t, {
          line: 'Кофейня Nur.',
          kind,
          features: FEATURES,
          have: HAVE,
          when,
          like: 'medicare',
          colors: ['#000000', '#ffffff', '#e8304a'],
        }).join('\n');
        expect(text).not.toMatch(/[{}]|undefined|null|NaN/);
        expect(text).toContain('Medicare');
      }
  });
  it('comes back after a visit, and never breaks on what the browser kept', () => {
    const now = Date.now();
    const own = { ...EMPTY, line: 'Кофейня Nur', kind: 'shop', features: ['pay'], when: 'asap', like: 'mazzo' };
    const kept = (v: object, at = now) => readBrief(JSON.stringify({ ...v, at }), now);
    expect(kept(own)).toEqual(own);
    expect(kept(own, now - 40 * 24 * 3600e3)).toEqual(EMPTY);
    expect(
      kept({ line: 7, kind: 'yacht', features: ['pay', 'teleport'], have: 'logo', when: null, like: 'x', colors: ['red'] }),
    ).toEqual({
      ...EMPTY,
      features: ['pay'],
    });
    for (const raw of [null, '', '{', '[]', 'null', '42']) expect(readBrief(raw, now)).toEqual(EMPTY);
  });
});

describe('a picture in flight', () => {
  /** What the browser does with the matrix: a corner of the flat picture becomes a point of the screen. */
  const put = (matrix: string, x: number, y: number) => {
    const m = matrix.slice(9, -1).split(',').map(Number);
    const w = m[3] * x + m[7] * y + m[15];
    return { x: (m[0] * x + m[4] * y + m[12]) / w, y: (m[1] * x + m[5] * y + m[13]) / w };
  };
  it('lands exactly on the four corners it is given', () => {
    const [w, h] = [640, 400];
    const seats = [
      [
        [10, 20],
        [330, 40],
        [300, 260],
        [30, 220],
      ],
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
    ].map(q => q.map(([x, y]) => ({ x, y })));
    for (const q of seats)
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ].forEach(([x, y], i) => {
        const p = put(lay(w, h, q), x, y);
        expect(p.x).toBeCloseTo(q[i].x, 1);
        expect(p.y).toBeCloseTo(q[i].y, 1);
      });
  });
});

describe('cases', () => {
  it('are complete and all sit on the disc', () => {
    expect(new Set(CASES.map(c => c.id)).size).toBe(CASES.length);
    expect([...DISC_ORDER].sort()).toEqual(CASES.map(c => c.id).sort());
    for (const c of CASES) {
      expect(c.url).toMatch(/^https:\/\//);
      expect(deskShot(c.id).src, c.id).toBeTruthy();
      for (const l of LANGS) {
        expect(c.line[l] && c.task[l] && c.built[l], `${c.id} ${l}`).toBeTruthy();
        expect(c.inside[l].length).toBe(c.inside.ru.length);
        for (const f of c.figures ?? [])
          expect(f.label[l] && (typeof f.value === 'string' || f.value[l]), `${c.id} ${l}`).toBeTruthy();
      }
    }
  });
  it('show a phone, and a close-up wherever there is a caption for one', () => {
    for (const c of CASES) {
      expect(phoneShot(c.id)?.src, c.id).toBeTruthy();
      expect(!!detailShot(c.id), c.id).toBe(!!c.detail);
      for (const l of LANGS) if (c.detail) expect(c.detail.title[l] && c.detail.text[l], `${c.id} ${l}`).toBeTruthy();
    }
  });
  it('promise nothing a visitor cannot check: no growth percentages', () => {
    expect(JSON.stringify(CASES)).not.toMatch(/\d\s*%|конверси|conversion|konversiya/i);
    for (const l of LANGS) expect(JSON.stringify(dicts[l])).not.toMatch(/\d\s*%/);
  });
  it('that ask to try something say what and where in every language', () => {
    expect(PROVEN.length).toBeGreaterThan(2);
    for (const c of CASES.filter(c => c.check))
      for (const l of LANGS) {
        const { url, act, paste, see } = c.check!;
        expect(typeof url === 'string' ? url : url[l], `${c.id} ${l}`).toMatch(/^https:\/\//);
        expect(act[l] && see[l] && (!paste || paste[l]), `${c.id} ${l}`).toBeTruthy();
      }
  });
});

describe('service pages and guides', () => {
  const every = LANGS.flatMap(l => texts[l].map(([path, text]) => ({ l, path, text, all: JSON.stringify(text) })));

  it('link only to pages and places that exist', () => {
    const anchors = (path: string) => {
      const text = texts.ru.find(([p]) => p === path)?.[1];
      return text?.type === 'guide' ? text.parts.map(p => p.id) : ['estimate'];
    };
    const links = [...every, ...LANGS.map(l => ({ l, path: 'dictionary', all: JSON.stringify(dicts[l]) }))].flatMap(
      ({ l, path, all }) => [...all.matchAll(/\]\(([^)]+)\)/g)].map(m => ({ from: `${l} ${path}`, to: m[1] })),
    );
    expect(links.length).toBeGreaterThan(100);
    for (const { from, to } of links) {
      if (/^https:\/\//.test(to)) continue;
      const [path, anchor] = to.split('#');
      expect(PATHS, `${from} → ${to}`).toContain(path);
      if (anchor) expect(anchors(path), `${from} → ${to}`).toContain(anchor);
    }
    for (const { all, l, path } of every)
      expect(all.match(/\{\w+\}/g)?.map(k => plain(dicts[l], k)) ?? [], `${l} ${path}`).not.toContain('');
  });
  it('name percentages only where they are somebody’s published fee', () => {
    for (const { l, path, all } of every)
      if (!path.endsWith('online-payments')) expect(all, `${l} ${path}`).not.toMatch(/\d\s*%/);
  });
  it('point only to cases and guides that exist', () => {
    for (const o of OFFERS) {
      expect(o.cases.length && o.cases.every(id => CASES.some(c => c.id === id)), o.id).toBe(true);
      expect(
        o.guides.every(id => GUIDES.some(g => g.id === id)),
        o.id,
      ).toBe(true);
    }
    for (const g of GUIDES) {
      expect(g.offers.length && g.offers.every(id => OFFERS.some(o => o.id === id)), g.id).toBe(true);
      for (const l of LANGS)
        expect(Object.keys((texts[l].find(([p]) => p === '/guides')![1] as { items: object }).items)).toContain(g.id);
    }
  });
  it('draw the example they type', () => {
    for (const o of OFFERS)
      for (const l of LANGS) {
        const text = texts[l].find(([p]) => p === pathOf(o.id))![1];
        if (text.type !== 'offer') throw new Error(o.id);
        const got = sketchOf({ ...EMPTY, ...applyLine({ ...EMPTY, kind: o.kind }, text.demo) });
        expect(got.name, `${o.id} ${l}`).toMatch(/^\p{Lu}\p{L}+$/u);
        expect(got.trade, `${o.id} ${l}`).not.toBe('any');
        expect(got.features.length, `${o.id} ${l}`).toBeGreaterThan(0);
      }
  });
});

describe('search', () => {
  const pages = LANGS.flatMap(lang =>
    PATHS.map(path => ({ lang, path, t: dicts[lang], text: texts[lang].find(([p]) => p === path)?.[1] ?? null })),
  );
  it('gives every page its own title and a readable description', () => {
    const metas = pages.map(pageMeta);
    expect(new Set(metas.map(m => m.title)).size).toBe(pages.length);
    for (const m of metas) {
      expect(m.title.length, m.title).toBeLessThanOrEqual(75);
      expect(m.description.length, m.description).toBeGreaterThan(50);
      expect(m.description.length, m.description).toBeLessThan(200);
      expect(JSON.stringify(m)).not.toMatch(/undefined|NaN|\{\w+\}|\]\(/);
    }
  });
  it('points every language of a page at the other two', () => {
    for (const p of pages) expect(headTags(pageMeta(p), p.lang, p.path).filter(x => x[0] === 'link').length).toBe(5);
  });
  it('tells machines who the studio is and what the page is about', () => {
    for (const p of pages) {
      const graph = schema(p) as Record<string, unknown>[];
      const json = JSON.stringify(graph);
      const types = graph.map(n => [n['@type']].flat()).flat();
      expect(json, `${p.lang} ${p.path}`).not.toMatch(/undefined|null|NaN|\{\w+\}|\]\(|\*\*/);
      expect(types).toContain('Organization');
      expect(types).toContain('WebSite');
      if (p.path !== '/') expect(types).toContain('BreadcrumbList');
      if (p.path.startsWith('/services/')) expect(types).toContain('Service');
      if (p.path.startsWith('/guides/')) expect(types).toContain('Article');
      if (p.path === '/' || p.path.startsWith('/services/') || p.path.startsWith('/guides/')) expect(types).toContain('FAQPage');
      // Every reference inside the graph leads to a node that is really there.
      const ids = new Set(graph.map(n => n['@id']));
      for (const m of json.matchAll(/\{"@id":"([^"]+)"\}/g)) expect(ids, `${p.lang} ${p.path}`).toContain(m[1]);
    }
  });
  it('puts the whole studio into llms.txt', async () => {
    const text = await llms();
    for (const id of [...OFFERS, ...GUIDES].map(x => pathOf(x.id))) expect(text).toContain(`https://vantalab.uz/en${id}`);
    for (const c of CASES) expect(text).toContain(c.name);
    expect(text).toMatch(/software development studio/i);
    expect(text).not.toMatch(/undefined|\{\w+\}|\*\*|\u00a0/);
  });
});
