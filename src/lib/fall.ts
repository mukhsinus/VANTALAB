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

/** What was typed is drawn into the round button at the end of the field, digit by digit. The field itself is not touched. */
export function swallow(field: HTMLInputElement, button: HTMLElement, ms = 640): Promise<void> {
  const line = field.parentElement!;
  const box = line.getBoundingClientRect();
  const f = field.getBoundingClientRect();
  const b = button.getBoundingClientRect();
  const css = getComputedStyle(field);
  const layer = document.createElement('div');
  layer.className = 'fall swallow';
  layer.setAttribute('aria-hidden', 'true');
  const ghost = document.createElement('span');
  ghost.textContent = field.value;
  ghost.style.cssText = `left:${f.left - box.left + parseFloat(css.paddingLeft)}px;top:${f.top - box.top}px;line-height:${f.height}px;letter-spacing:${css.letterSpacing}`;
  for (const k of FONT) ghost.style[k] = css[k];
  layer.append(ghost);
  line.append(layer);
  const hole = { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2 };
  const all = glyphs(ghost, layer, hole);
  ghost.remove();
  return new Promise(done => {
    const t0 = performance.now();
    const step = (now: number) => {
      const q = Math.min(1, (now - t0) / ms);
      for (const g of all) {
        const t = Math.min(1, Math.max(0, (q - g.rank * 0.5) / 0.5));
        const left = pull(g, hole, t, 0.2, -0.9);
        g.el.style.opacity = String(Math.min(1, left / (b.width * 0.42)));
      }
      if (q < 1) return void requestAnimationFrame(step);
      layer.remove();
      done();
    };
    requestAnimationFrame(step);
  });
}
