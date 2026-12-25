import { describe, expect, it } from 'vitest';
import { CASES, DISC_ORDER } from '@/data/cases';
import { betterFit, FEATURES, HAVE, SERVICES, WHEN } from '@/data/pricing';
import { deskShot, detailShot, phoneShot } from '@/data/shots';
import { LANGS, loadDict, localize, splitPath, type Dict } from '@/i18n';
import { duration, plural } from '@/i18n/format';
import { composeBrief, type Brief } from '@/lib/brief';
import { faqAnswers, pageMeta, PATHS } from '@/lib/seo';

const dicts = Object.fromEntries(await Promise.all(LANGS.map(async l => [l, await loadDict(l)]))) as Record<string, Dict>;

/** The shape of a dictionary: keys and list lengths, without the words themselves. */
const shape = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(shape)
    : v && typeof v === 'object'
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
      : typeof v;

describe('translations', () => {
  it.each(LANGS)('%s has every text of the Russian version', l => {
    const plain = (d: Dict) => shape({ ...d, plurals: undefined, seo: undefined });
    expect(plain(dicts[l])).toEqual(plain(dicts.ru));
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
    const base: Brief = { kind: null, features: [], have: [], when: null, like: null };
    expect(composeBrief(t, base)).toEqual([]);
    for (const kind of [...SERVICES.map(s => s.id), 'help' as const])
      for (const when of WHEN) {
        const text = composeBrief(t, { kind, features: FEATURES, have: HAVE, when, like: 'medicare' }).join('\n');
        expect(text).not.toMatch(/[{}]|undefined|null|NaN/);
        expect(text).toContain('Medicare');
      }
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
        for (const f of c.figures ?? []) expect(f.label[l] && (typeof f.value === 'string' || f.value[l]), `${c.id} ${l}`).toBeTruthy();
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
});

describe('search', () => {
  it.each(LANGS)('%s pages have their own titles and readable descriptions', l => {
    const metas = PATHS.map(path => pageMeta({ lang: l, path, t: dicts[l] }));
    expect(new Set(metas.map(m => m.title)).size).toBe(PATHS.length);
    for (const m of metas) {
      expect(m.description.length).toBeGreaterThan(50);
      expect(JSON.stringify(m)).not.toMatch(/undefined|NaN|\{\w+\}/);
    }
    expect(faqAnswers(dicts[l]).map(f => f.a).join()).not.toMatch(/\{\w+\}/);
  });
});
