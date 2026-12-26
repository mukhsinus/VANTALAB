import type { Lang } from '@/i18n';
import { ART, type Ink } from './art';
import { inkOn, LOOK, spacing, type Look } from './look';
import type { Sketch } from './Mini';
import { COPY, type Palette, type TradeId } from './trades';
import { LABEL, WORDS } from './words';

/** The size of one project in the texture of the disc. */
const W = 512;
const H = 320;
/** One per cent of the width, as in the preview. */
const U = W / 100;

const INK: Record<Ink, number> = { b: 0, n: 1, a: 2, s: 3, w: 4 };
/** A canvas knows the widths of a variable font only by their names. */
const STRETCH: [number, string][] = [
  [50, 'ultra-condensed'],
  [62.5, 'extra-condensed'],
  [75, 'condensed'],
  [87.5, 'semi-condensed'],
  [100, 'normal'],
  [112.5, 'semi-expanded'],
  [125, 'expanded'],
  [150, 'extra-expanded'],
];
const stretch = (wide: number) => STRETCH.reduce((a, b) => (Math.abs(b[0] - wide) < Math.abs(a[0] - wide) ? b : a))[1];

function font(x: CanvasRenderingContext2D, look: Pick<Look, 'wide' | 'bold'>, size: number, gap = 0) {
  x.font = `700 ${size}px sans-serif`;
  x.font = `${look.bold} ${stretch(look.wide)} ${size}px Flex, sans-serif`;
  if ('letterSpacing' in x) x.letterSpacing = `${(gap * size).toFixed(2)}px`;
}

function art(x: CanvasRenderingContext2D, id: TradeId, pal: Palette, cx: number, cy: number, size: number) {
  x.save();
  x.translate((cx - size / 2) * U, (cy - size / 2) * U);
  x.scale((size * U) / 100, (size * U) / 100);
  x.lineCap = x.lineJoin = 'round';
  for (const s of ART[id]) {
    const p = new Path2D(s.d);
    if (s.f) {
      x.fillStyle = pal[INK[s.f]];
      x.fill(p);
    }
    if (s.l) {
      x.strokeStyle = pal[INK[s.l]];
      x.lineWidth = s.w ?? 1;
      x.stroke(p);
    }
  }
  x.restore();
}

function pill(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, r: number, color: string) {
  x.fillStyle = color;
  x.beginPath();
  x.roundRect(l * U, t * U, w * U, h * U, r * U);
  x.fill();
}

/** The biggest title that fits the box (in units), with its lines. */
function title(x: CanvasRenderingContext2D, text: string, look: Look, box: { w: number; h: number; lines: number; max: number }) {
  const words = (look.caps ? text.toUpperCase() : text).split(' ');
  for (let size = box.max; ; size *= 0.95) {
    font(x, look, size * U, spacing(look));
    const lines: string[] = [];
    for (const w of words) {
      const last = lines[lines.length - 1];
      if (last !== undefined && x.measureText(`${last} ${w}`).width <= box.w * U) lines[lines.length - 1] = `${last} ${w}`;
      else lines.push(w);
    }
    const wide = Math.max(...lines.map(l => x.measureText(l).width));
    if ((wide <= box.w * U && lines.length <= box.lines && lines.length * size <= box.h) || size < 3) return { lines, size };
  }
}

function button(x: CanvasRenderingContext2D, text: string, pal: Palette, left: number, top: number, center = false) {
  font(x, { wide: 104, bold: 640 }, 4.1 * U);
  const w = x.measureText(text).width / U + 9;
  const l = center ? left - w / 2 : left;
  pill(x, l, top, w, 9.4, 4.7, pal[2]);
  x.fillStyle = inkOn(pal[2], pal);
  x.textAlign = 'left';
  x.fillText(text, (l + 4.5) * U, (top + 6.15) * U);
}

/** The visitor's future site as one more tile of the disc. */
export function drawTile(s: Sketch, lang: Lang): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  // Pictures in the disc stand with their feet to the hole. This one is turned round: in front of the camera it must be upright.
  x.translate(W, H);
  x.rotate(Math.PI);
  const { pal, trade } = s;
  const look = LOOK[trade];
  const copy = COPY[trade][lang];
  const name = s.name || (trade === 'any' ? WORDS[lang].you : LABEL[trade][lang]);
  x.fillStyle = pal[0];
  x.fillRect(0, 0, W, H);

  if (s.kind === 'bot') {
    art(x, trade, pal, 26, 38, 66);
    pill(x, 52, 6, 42, 70, 5, '#08090b');
    pill(x, 53.4, 7.4, 39.2, 70, 4, '#f1f3f6');
    pill(x, 53.4, 7.4, 39.2, 10.5, 4, pal[2]);
    font(x, { wide: 112, bold: 680 }, 4.6 * U);
    x.fillStyle = inkOn(pal[2], pal);
    x.fillText(name, 57 * U, 14.2 * U, 33 * U);
    pill(x, 56, 21, 30, 13, 2.4, '#ffffff');
    pill(x, 59, 24.4, 23, 2, 1, '#c5cad2');
    pill(x, 59, 28.6, 16, 2, 1, '#c5cad2');
    pill(x, 66, 37, 24, 8, 2.4, pal[2]);
    pill(x, 56, 48, 16, 7.4, 2.4, '#d9dee6');
    pill(x, 74, 48, 16, 7.4, 2.4, '#d9dee6');
    return c;
  }

  const app = s.kind === 'webapp';
  const left = app ? 16 : 6;
  if (app) {
    pill(x, 0, 0, 10, 70, 0, pal[3]);
    for (let i = 0; i < 4; i++) pill(x, 3.2, 12 + i * 8, 3.6, 3.6, 1.1, i ? pal[4] : pal[2]);
  }
  pill(x, left, 5.4, 5, 5, 2.5, pal[2]);
  font(x, { wide: 118, bold: 680 }, 5.6 * U, -0.02);
  x.fillStyle = pal[1];
  x.fillText(name, (left + 7) * U, 9.9 * U, 58 * U);
  if (app) {
    for (let i = 0; i < 4; i++) {
      pill(x, left, 17 + i * 6.4, 76, 5, 1.2, pal[3]);
      pill(x, left + 1.6, 18.6 + i * 6.4, 1.8, 1.8, 0.9, pal[2]);
      pill(x, left + 5.4, 18.7 + i * 6.4, 20 - (i % 3) * 4, 1.6, 0.8, inkOn(pal[3], pal));
      pill(x, left + 64, 18.2 + i * 6.4, 9, 2.6, 1.3, i % 3 ? pal[4] : pal[2]);
    }
    [10, 15, 8, 17, 13, 21, 16].forEach((h, i) => pill(x, left + i * 11, 68 - h, 9.6, h, 1, i === 5 ? pal[2] : pal[4]));
    return c;
  }

  x.textBaseline = 'alphabetic';
  if (look.hero === 'poster') {
    art(x, trade, pal, 75, 46, 47);
    const t = title(x, copy[0], look, { w: 88, h: 30, lines: 3, max: 16 });
    x.fillStyle = pal[1];
    t.lines.forEach((l, i) => x.fillText(l, left * U, (16.5 + t.size * (0.8 + i * 0.96)) * U));
    button(x, copy[2], pal, left, 48.5);
  } else if (look.hero === 'center') {
    art(x, trade, pal, 4, 56, 44);
    art(x, trade, pal, 95, 12, 44);
    const t = title(x, copy[0], look, { w: 64, h: 30, lines: 3, max: 11.5 });
    x.fillStyle = pal[1];
    x.textAlign = 'center';
    const top = 31 - (t.lines.length * t.size) / 2;
    t.lines.forEach((l, i) => x.fillText(l, 50 * U, (top + t.size * (0.8 + i)) * U));
    button(x, copy[2], pal, 50, top + t.lines.length * t.size + 3.4, true);
  } else {
    art(x, trade, pal, 82, 35, 52);
    const t = title(x, copy[0], look, { w: 56, h: 30, lines: 3, max: 11 });
    x.fillStyle = pal[1];
    const top = 32 - (t.lines.length * t.size) / 2;
    t.lines.forEach((l, i) => x.fillText(l, left * U, (top + t.size * (0.8 + i)) * U));
    button(x, copy[2], pal, left, top + t.lines.length * t.size + 3.4);
  }
  return c;
}
