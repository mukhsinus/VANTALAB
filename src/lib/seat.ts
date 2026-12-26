import { useEffect } from 'react';
import { drawEmpty } from '@/gl/empty';
import { stage } from '@/gl/stage';
import { useLang } from '@/i18n';
import { isEmpty, useBrief } from './brief';

let drawn = '';

/**
 * One place in the disc belongs to the visitor. It is empty at first; once the estimator knows something about
 * the business, the sketch of the future site takes it. `at` is the angle where the tile opens for the first time.
 */
export function useSeat(on: boolean, opts: { at?: number; wait?: number; taken?: boolean } = {}) {
  const { t, lang } = useLang();
  const brief = useBrief();
  const { at, wait = 0, taken = false } = opts;
  const free = isEmpty(brief) && !taken;
  useEffect(() => {
    if (!on || stage.ok === false) return;
    const key = JSON.stringify([lang, free, brief.line, brief.kind, brief.like, brief.colors]);
    if (key === drawn) return;
    let dead = false;
    const draw = async () => {
      const fonts = ['600 40px Flex', '600 40px Golos'].map(f => document.fonts.load(f, `${t.seat.yours}${brief.line}Aa`));
      const mini = free ? null : await import('@/mini');
      await Promise.all(fonts).catch(() => undefined);
      if (dead) return;
      drawn = key;
      stage.seat(mini ? mini.drawTile(mini.sketchOf(brief), lang) : drawEmpty(t.seat.yours), at);
    };
    const id = window.setTimeout(() => void draw().catch(() => undefined), wait);
    return () => {
      dead = true;
      clearTimeout(id);
    };
  }, [on, free, brief, lang, t, at, wait]);
  return free;
}
