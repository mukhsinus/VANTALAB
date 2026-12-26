import { lerp } from './motion';

/** One letter of a real text, laid over its own place. */
export interface Glyph {
  el: HTMLSpanElement;
  x: number;
  y: number;
  /** 0 falls first, 1 falls last. */
  rank: number;
}

const FONT = ['fontFamily', 'fontSize', 'fontWeight', 'fontStretch', 'fontVariationSettings'] as const;

/**
 * Copies a laid-out text letter by letter onto a layer above it. Positions are read from the page,
 * so kerning and line breaks survive and the HTML stays plain text for search engines.
 */
export function glyphs(text: Element, layer: HTMLElement, hole: { x: number; y: number }): Glyph[] {
  const box = layer.getBoundingClientRect();
  const css = getComputedStyle(text);
  const lh = parseFloat(css.lineHeight);
  const range = document.createRange();
  const walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  const all: Glyph[] = [];
  const sheet = document.createDocumentFragment();
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    [...node.data].forEach((ch, i) => {
      if (!ch.trim()) return;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      const el = document.createElement('span');
      el.textContent = ch;
      const x = r.left - box.left + r.width / 2;
      const y = r.top - box.top + r.height / 2;
      el.style.cssText = `left:${x}px;top:${y}px;width:${r.width}px;height:${lh}px;margin:${-lh / 2}px 0 0 ${-r.width / 2}px;line-height:${lh}px`;
      for (const f of FONT) el.style[f] = css[f];
      sheet.appendChild(el);
      all.push({ el, x, y, rank: Math.hypot(x - hole.x, y - hole.y) });
    });
  }
  layer.appendChild(sheet);
  [...all].sort((a, b) => a.rank - b.rank).forEach((g, i) => (g.rank = i / Math.max(1, all.length - 1)));
  return all;
}

/**
 * Moves a letter along its spiral: 0 rests in the text, 1 is at the centre of the hole.
 * The closer, the faster it turns and the more it is stretched towards the centre. Returns the distance left.
 */
export function pull(g: Glyph, hole: { x: number; y: number }, t: number, small = 0.16, swirl = -2.7): number {
  const e = t ** 2.3;
  const vx = g.x - hole.x;
  const vy = g.y - hole.y;
  const r = Math.hypot(vx, vy) * (1 - e);
  // Same direction as the disc turns.
  const turn = swirl * t ** 3;
  const a = Math.atan2(vy, vx) + turn;
  const x = hole.x + Math.cos(a) * r - g.x;
  const y = hole.y + Math.sin(a) * r - g.y;
  const size = lerp(1, small, e);
  const long = 1 + 1.5 * t ** 4;
  const deg = (a * 180) / Math.PI;
  const upright = (turn * 180) / Math.PI - deg;
  g.el.style.transform =
    `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${deg.toFixed(2)}deg) ` +
    `scale(${(size * long).toFixed(3)},${(size / Math.sqrt(long)).toFixed(3)}) rotate(${upright.toFixed(2)}deg)`;
  return r;
}

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => lerp(v, b[i], t) | 0).join()})`;
/** Gravitational redshift: light climbing out of the well loses energy. */
export const redshift = (t: number) => mix([242, 243, 245], [214, 40, 62], t);
