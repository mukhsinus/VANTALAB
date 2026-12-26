import type { Point } from '@/gl/horizon';

/**
 * A project picture that leaves its place on one page and becomes the picture of the next. Both get the same
 * name for the moment of the change, and the browser carries one into the other.
 */
const PARTS = { '.screen-desk': 'flyer-desk', '.screen-phone': 'flyer-phone' };

/** Something that is not an element yet, like a tile of the disc: its picture and the four corners where it is seen. */
export type Card = () => { pic: HTMLElement; at: Point[] } | null;

function name(root: Element | null | undefined): () => void {
  const list = Object.entries(PARTS).flatMap(([part, as]) => {
    const el = root?.querySelector<HTMLElement>(part);
    el?.style.setProperty('view-transition-name', as);
    return el ?? [];
  });
  return () => list.forEach(el => el.style.removeProperty('view-transition-name'));
}

/** How much of an element is on the screen, in square pixels. */
function seen(el: Element) {
  const r = el.getBoundingClientRect();
  const w = Math.min(r.right, window.innerWidth) - Math.max(r.left, 0);
  const h = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  return w > 0 && h > 0 && getComputedStyle(el).visibility !== 'hidden' ? w * h : 0;
}

/** Prepares a flight to the case page: `land` when the new page is there, `fly` when the change starts, `end` after it. */
export function prepareFlight(path: string, make?: Card | null) {
  const id = path.match(/\/portfolio\/([\w-]+)$/)?.[1];
  if (!id) return null;
  const card = make?.();
  const as = window.innerWidth < 768 ? 'flyer-phone' : 'flyer-desk';
  let undo: () => void;
  if (card) {
    card.pic.style.setProperty('view-transition-name', as);
    document.body.append(card.pic);
    undo = () => card.pic.remove();
  } else {
    const from = [...document.querySelectorAll(`.screens[data-id="${id}"]`)].map(el => ({ el, area: seen(el) }));
    const best = from.sort((a, b) => b.area - a.area)[0];
    if (!best?.area) return null;
    undo = name(best.el);
  }
  let goal: Element | null = null;
  return {
    land() {
      undo();
      const next = document.querySelector(`.case-head .screens[data-id="${id}"]`);
      goal = next?.querySelector(as === 'flyer-desk' ? '.screen-desk' : '.screen-phone') ?? null;
      undo = name(next);
    },
    fly() {
      if (card && goal) throwCard(card.at, goal.getBoundingClientRect(), as);
    },
    end: () => undo(),
  };
}

/**
 * The browser would morph a tile seen in perspective through a needle. So the way is drawn here: the card
 * leaves the disc along an arc, turns upright and straightens out while it grows.
 */
function throwCard(from: Point[], to: DOMRect, as: string) {
  const { width: w, height: h } = to;
  const flat = [
    { x: to.left, y: to.top },
    { x: to.right, y: to.top },
    { x: to.right, y: to.bottom },
    { x: to.left, y: to.bottom },
  ];
  const shape = (q: Point[]) => {
    const c = { x: q.reduce((s, p) => s + p.x, 0) / 4, y: q.reduce((s, p) => s + p.y, 0) / 4 };
    const [dx, dy] = [q[1].x - q[0].x + q[2].x - q[3].x, q[1].y - q[0].y + q[2].y - q[3].y];
    const turn = Math.atan2(dy, dx);
    const size = Math.hypot(dx, dy) / 2;
    const [s, k] = [Math.sin(-turn), Math.cos(-turn)];
    const own = q.map(p => ({ x: ((p.x - c.x) * k - (p.y - c.y) * s) / size, y: ((p.x - c.x) * s + (p.y - c.y) * k) / size }));
    return { c, turn, size, own };
  };
  const [a, b] = [shape(from), shape(flat)];
  // Over the middle of the way the card is higher than on a straight line.
  const top = { x: (a.c.x * 2 + b.c.x) / 3, y: Math.min(a.c.y, b.c.y) - h * 0.22 };
  const steps = 40;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    const [p, q, r] = [(1 - e) ** 2, 2 * e * (1 - e), e * e];
    const c = { x: a.c.x * p + top.x * q + b.c.x * r, y: a.c.y * p + top.y * q + b.c.y * r };
    const size = a.size * (b.size / a.size) ** e;
    const turn = a.turn * (1 - e);
    const [s, k] = [Math.sin(turn), Math.cos(turn)];
    const corners = a.own.map((o, n) => {
      const x = o.x + (b.own[n].x - o.x) * e;
      const y = o.y + (b.own[n].y - o.y) * e;
      return { x: c.x + (x * k - y * s) * size, y: c.y + (x * s + y * k) * size };
    });
    return { width: `${w}px`, height: `${h}px`, transform: lay(w, h, corners) };
  });
  document.documentElement.animate(frames, { duration: 950, fill: 'both', pseudoElement: `::view-transition-group(${as})` });
}

/** The transform that lays a flat w × h picture exactly over four points of the screen. */
export function lay(w: number, h: number, [a, b, c, d]: Point[]): string {
  const [x1, x2, sx] = [b.x - c.x, d.x - c.x, a.x - b.x + c.x - d.x];
  const [y1, y2, sy] = [b.y - c.y, d.y - c.y, a.y - b.y + c.y - d.y];
  const det = x1 * y2 - x2 * y1;
  const g = (sx * y2 - x2 * sy) / det;
  const k = (x1 * sy - sx * y1) / det;
  const m = [
    [(b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w],
    [(d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h],
    [0, 0, 1, 0],
    [a.x, a.y, 0, 1],
  ];
  return `matrix3d(${m
    .flat()
    .map(v => +v.toFixed(8))
    .join(',')})`;
}
