import type { Lang } from '@/i18n';
import type { Palette, TradeId } from './trades';

/** Every trade gets its own voice: how the first screen is laid out and how wide and heavy the letters are. */
export interface Look {
  hero: 'split' | 'poster' | 'center';
  /** Axes of the variable font: width 25–151, weight 300–900. */
  wide: number;
  bold: number;
  caps?: boolean;
}

export const LOOK: Record<TradeId, Look> = {
  coffee: { hero: 'split', wide: 116, bold: 640 },
  food: { hero: 'poster', wide: 148, bold: 800 },
  sweets: { hero: 'split', wide: 92, bold: 700 },
  clinic: { hero: 'split', wide: 104, bold: 520 },
  beauty: { hero: 'center', wide: 25, bold: 380 },
  furniture: { hero: 'split', wide: 126, bold: 460 },
  building: { hero: 'split', wide: 151, bold: 620 },
  education: { hero: 'split', wide: 110, bold: 780 },
  travel: { hero: 'poster', wide: 25, bold: 800 },
  auto: { hero: 'poster', wide: 151, bold: 860, caps: true },
  fashion: { hero: 'split', wide: 25, bold: 560, caps: true },
  fitness: { hero: 'poster', wide: 128, bold: 900, caps: true },
  flowers: { hero: 'center', wide: 94, bold: 440 },
  tech: { hero: 'split', wide: 122, bold: 560 },
  logistics: { hero: 'split', wide: 132, bold: 660 },
  law: { hero: 'split', wide: 60, bold: 400 },
  event: { hero: 'center', wide: 25, bold: 820 },
  agro: { hero: 'split', wide: 114, bold: 640 },
  any: { hero: 'split', wide: 151, bold: 560 },
};

/** Average advance of a letter in em, measured on the titles themselves: enough to fit one without touching the layout. */
export function advance(l: Look, lang: Lang): number {
  const wide = l.wide - 100;
  const letter = 0.566 + wide * (wide > 0 ? 0.0016 : 0.00085) + (l.bold - 500) * 0.00013;
  return letter * (lang === 'ru' ? 1 : 0.875) * (l.caps ? 1.17 : 1) + spacing(l);
}
export const spacing = (l: Look) => (l.wide > 100 ? -0.04 : l.wide > 60 ? -0.022 : -0.01);

/** Largest size at which a title fits a box: no word breaks, no more than `lines` lines, no taller than `height`. */
export function fit(
  title: string,
  look: Look,
  lang: Lang,
  box: { width: number; height: number; lines: number; max: number },
): number {
  const k = advance(look, lang) * 1.05;
  const words = title.split(' ');
  let size = Math.min(box.max, box.width / (Math.max(...words.map(w => w.length)) * k));
  // Lay the words out greedily, as the browser will.
  for (;;) {
    const room = box.width / (size * k);
    let rows = 1;
    let used = 0;
    for (const w of words) {
      if (used && used + 0.45 + w.length > room) {
        rows++;
        used = w.length;
      } else used += (used ? 0.45 : 0) + w.length;
    }
    if ((rows <= box.lines && rows * size <= box.height) || size < 2) return size;
    size *= 0.97;
  }
}

const light = (hex: string) => {
  const c = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** Text colour for a coloured surface. Saturated colours look better under light text, so it only has to be good enough. */
export function inkOn(surface: string, pal: Palette): string {
  const [dark, pale] = [pal[0], pal[1]].sort((a, b) => light(a) - light(b));
  for (const c of [pale, '#ffffff']) if (light(c) > 0.6 && contrast(surface, c) >= 3.4) return c;
  return light(dark) < 0.1 ? dark : '#0b0c0e';
}

/** Before the visitor has said anything there is only pencil on dark paper. */
export const PENCIL: Palette = ['#0c0e12', '#5b626e', '#262b34', '#1b1f26', '#262b34'];

export const paint = (pal: Palette): Record<string, string> => ({
  '--mb': pal[0],
  '--mn': pal[1],
  '--ma': pal[2],
  '--ms': pal[3],
  '--mw': pal[4],
  '--ma-ink': inkOn(pal[2], pal),
  '--ms-ink': inkOn(pal[3], pal),
  '--mw-ink': inkOn(pal[4], pal),
});
