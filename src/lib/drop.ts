import { PAST, Sheet, STEP, type Wave } from '@/gl/sheet';
import { hole } from './iris';
import { clamp, finePointer, onScroll } from './motion';

/**
 * A place where the small black hole can rest, in pixels from the corner of the light half.
 * `line` is the height at which the reader has to be for it to come here.
 */
interface Place {
  el: HTMLElement | null;
  x: number;
  y: number;
  r: number;
  line: number;
  /** Below 1 it is worth a longer way, above 1 it gives way to its neighbours. */
  cost: number;
}

/** How far the canvas reaches beyond the screen, in screens, so that a quick swipe does not outrun it. */
const SPARE = 0.3;
/** The canvas also covers this much of the dark halves, where the hole comes from and goes to. */
const OVER = 140;

/** What lies on the sheet and is rocked when a wave passes under it. */
const AFLOAT =
  '.pull .w > span, .svc-in:not(.svc-dark) > *, .kind, .chip, .est-tries button, .faq-item button, .proc-list li > *, .related a, .pieces li, .article p, .article li, .case-body section > *';
/** Pixels in a second, the same as in the shader. */
const WAVE_SPEED = 820;

/** How wide the dent is for a hole of this radius. Small ones are heavy too, but nothing weighs nothing. */
const weigh = (r: number) => clamp(15 + r * 0.62, 18, 34) * Math.min(1, r / 3);

/**
 * The light half of the page is an elastic sheet, and a small black hole travels over it with the reader:
 * from the full stop of a heading to the arrow of a row, along the steps, to the open question.
 * Elements ask for it with `data-rest`: the radius in pixels, or nothing if their own size will do.
 */
export class Drop {
  private sheet: Sheet;
  private places: Place[] = [];
  private at: Place | null = null;
  private held: HTMLElement | null = null;
  private offX = 0;
  private offY = 0;
  private vx = 0;
  private vy = 0;
  private r = 0;
  private vr = 0;
  private mass = 24;
  private x = 0;
  private y = 0;
  private hop = 0;
  private trail: [t: number, x: number, y: number, r: number][] = [];
  private past = new Float32Array(PAST * 3);
  private waves: Wave[] = [];
  private mouse = { x: 0, y: 0, k: 0, tx: 0, ty: 0, tk: 0, moved: 0 };
  private top = 0;
  private w = 0;
  private h = 0;
  private arc = 0;
  private raf = 0;
  private last = 0;
  private drawn = '';
  private seen = false;
  private stale = true;
  private slow = 0;
  private dpr: number;
  private off: (() => void)[] = [];

  constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    /** The page above is light too: there is no dark edge for the drop to come from. */
    private plain: boolean,
    private onFail: () => void,
  ) {
    this.sheet = new Sheet(canvas);
    this.sheet.onChange = alive => {
      // While there is nothing to draw with, the ordinary buttons and dots are back.
      if (alive) host.dataset.drop = '';
      else delete host.dataset.drop;
      this.drawn = '';
      this.wake();
    };
    // Soft shades and thin lines: a phone needs no more than this.
    this.dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.6 : 2);

    const io = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.wake();
    });
    io.observe(host);
    const again = () => {
      this.stale = true;
      this.wake();
    };
    const ro = new ResizeObserver(again);
    ro.observe(host);
    const mo = new MutationObserver(list => {
      if (list.some(m => !(m.target as Element).closest?.('.est-view'))) again();
    });
    mo.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-open'] });
    void document.fonts.ready.then(again);

    const call = (e: PointerEvent) =>
      this.hold((e.target as Element).closest('[data-rest-host]')?.querySelector<HTMLElement>('[data-rest]') ?? null);
    const press = (e: MouseEvent) => {
      const b = host.getBoundingClientRect();
      this.wave(e.clientX - b.left, e.clientY - b.top, 0.55);
    };
    // A finger that starts a swipe is not a press: there the wave waits for the tap itself.
    const down = (e: PointerEvent) => (e.pointerType === 'mouse' ? press(e) : call(e));
    const tap = (e: MouseEvent) => !finePointer() && e.detail > 0 && press(e);
    const up = (e: PointerEvent) => e.pointerType !== 'mouse' && this.hold(null);
    host.addEventListener('pointerdown', down, { passive: true });
    host.addEventListener('click', tap);
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    const spot = () => this.spot();
    hole.spot = spot;
    this.off = [() => io.disconnect(), () => ro.disconnect(), () => mo.disconnect(), onScroll(() => this.wake())];
    this.off.push(() => {
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('click', tap);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      // The next page may already have a hole of its own.
      if (hole.spot === spot) hole.spot = () => null;
    });

    if (finePointer()) {
      const move = (e: PointerEvent) => {
        const b = host.getBoundingClientRect();
        const m = this.mouse;
        m.tx = e.clientX - b.left;
        m.ty = e.clientY - b.top;
        m.tk = m.ty > this.arc && m.ty < b.height - this.arc ? 1 : 0;
        m.moved = performance.now();
        this.wake();
      };
      const leave = () => {
        this.mouse.tk = 0;
        this.hold(null);
      };
      host.addEventListener('pointermove', move, { passive: true });
      host.addEventListener('pointerleave', leave);
      host.addEventListener('pointerover', call, { passive: true });
      this.off.push(() => {
        host.removeEventListener('pointermove', move);
        host.removeEventListener('pointerleave', leave);
        host.removeEventListener('pointerover', call);
      });
    }
  }

  private wait = 0;
  /** The row under the pointer calls the drop. It goes back a moment after the pointer has left. */
  private hold(el: HTMLElement | null) {
    clearTimeout(this.wait);
    if (el === this.held) return;
    const set = () => {
      this.held = el;
      this.wake();
    };
    if (el) set();
    else this.wait = window.setTimeout(set, 420);
  }

  private wave(x: number, y: number, power: number) {
    this.waves = [{ x, y, age: 0, power }, ...this.waves].slice(0, 4);
    this.rock(x, y, power);
    this.wake();
  }

  /** Everything on the sheet is lifted by the wave when it gets there, and swings back. */
  private rock(x: number, y: number, power: number) {
    const b = this.host.getBoundingClientRect();
    const vh = window.innerHeight;
    this.host.querySelectorAll<HTMLElement>(AFLOAT).forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || !r.width) return;
      const dx = r.left + r.width / 2 - b.left - x;
      const dy = r.top + r.height / 2 - b.top - y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = (power * 13 * Math.exp(-d / 330)) / d;
      if (k * d < 0.6) return;
      const move = (f: number) => `${(dx * k * f).toFixed(2)}px ${(dy * k * f).toFixed(2)}px`;
      el.animate(
        { translate: ['0px 0px', move(1), move(-0.38), '0px 0px'] },
        { duration: 640, delay: (d / WAVE_SPEED) * 1000, easing: 'ease-in-out' },
      );
    });
  }

  /** Where the drop is on the screen, if it can be seen. */
  spot() {
    if (!this.seen || this.r < 3) return null;
    const b = this.host.getBoundingClientRect();
    return { x: b.left + this.x, y: b.top + this.y, r: this.r };
  }

  private wake = () => {
    if (this.raf || !this.seen || document.hidden) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  };

  private spotOf(el: HTMLElement, b: DOMRect) {
    const q = el.getBoundingClientRect();
    return { x: q.left + q.width / 2 - b.left, y: q.top + q.height / 2 - b.top, w: q.width };
  }

  private measure(b: DOMRect) {
    this.stale = false;
    this.w = b.width;
    this.h = b.height;
    this.arc = parseFloat(getComputedStyle(this.host).borderTopLeftRadius.split(' ')[1] ?? '') || 0;
    const list: Place[] = [];
    this.host.querySelectorAll<HTMLElement>('[data-rest]').forEach(el => {
      if (!el.offsetParent || el.closest('[data-open="false"]')) return;
      const s = this.spotOf(el, b);
      const r = Number(el.dataset.rest) || s.w / 2 || parseFloat(getComputedStyle(el).fontSize) * 0.112;
      list.push({ el, x: s.x, y: s.y, r, line: s.y, cost: Number(el.dataset.cost) || 1 });
    });
    // Against the light of the dawn it waits above the edge, beside the clock of the night.
    // Elsewhere, and on a phone, where there is no free place, it is born from the edge itself.
    const dawn = b.width >= 900 && this.host.previousElementSibling?.className === 'dawn';
    const x = b.width * (dawn ? 0.605 : 0.5);
    const edge = this.arc * (1 - Math.sqrt(1 - ((x / b.width) * 2 - 1) ** 2));
    if (!this.plain) list.push({ el: null, x, y: edge - (dawn ? 40 : 4), r: dawn ? 24 : 0, line: 0, cost: 1 });
    list.push({ el: null, x: b.width / 2, y: b.height + 90, r: 20, line: b.height + 40, cost: 1 });
    this.places = list;
    // The same place under a new measure is not a jump.
    if (this.at) this.at = list.find(p => p.el === this.at!.el && (p.el || p.line > 0 === this.at!.line > 0)) ?? null;
  }

  private choose(b: DOMRect): Place | null {
    const held = this.held && this.places.find(p => p.el === this.held);
    if (held) return held;
    const h = window.innerHeight;
    const eye = h * 0.5 - b.top;
    let best: Place | null = null;
    let least = Infinity;
    for (const p of this.places) {
      // A place that moves with the screen has to be looked at again.
      const cost = Math.abs((p === this.at ? this.at.line : p.line) - eye) * p.cost - (p === this.at ? h * 0.045 : 0);
      if (cost < least) {
        least = cost;
        best = p;
      }
    }
    return best;
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.host.isConnected || !this.seen) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const b = this.host.getBoundingClientRect();
    if (this.stale) this.measure(b);

    const next = this.choose(b);
    if (!next) return;
    if (next.el) {
      const s = this.spotOf(next.el, b);
      next.x = s.x;
      next.y = s.y;
      next.line = s.y;
    } else if (next.line > 0) {
      // Once it has left through the lower edge, it falls away into the dark.
      next.r = this.y < b.height + 12 ? 20 : 0;
    }
    if (next !== this.at) {
      if (!this.at && !this.trail.length) {
        // The first look: it is simply there, or waits in the dark above. One picture, no work for a page being loaded.
        this.offX = this.offY = 0;
        this.r = next.r;
        this.mass = weigh(next.r);
      } else {
        this.offX = this.x - next.x;
        this.offY = this.y - next.y;
      }
      this.hop = Math.hypot(this.offX, this.offY);
      if (this.at?.el) delete this.at.el.dataset.held;
      this.at = next;
    }

    // A spring to the place. It is a little softer sideways, so long ways are curved.
    for (let left = dt; left > 0; left -= 1 / 240) {
      const s = Math.min(left, 1 / 240);
      this.vx += (-58 * this.offX - 11.6 * this.vx) * s;
      this.vy += (-78 * this.offY - 13.4 * this.vy) * s;
      this.offX += this.vx * s;
      this.offY += this.vy * s;
      this.vr += (-150 * (this.r - next.r) - 22 * this.vr) * s;
      this.r = Math.max(0, this.r + this.vr * s);
    }
    this.x = next.x + this.offX;
    this.y = next.y + this.offY;
    const heavy = weigh(this.r);
    this.mass += (heavy - this.mass) * (1 - Math.exp(-dt * 6));

    const gap = Math.hypot(this.offX, this.offY);
    if (next.el) next.el.toggleAttribute('data-held', gap < Math.max(6, next.r * 0.6));
    if (this.hop > 90 && gap < 5 && next.el) {
      this.wave(this.x, this.y, 0.34);
      this.hop = 0;
    }

    const m = this.mouse;
    const f = 1 - Math.exp(-dt * 8);
    if (m.k < 0.01) {
      m.x = m.tx;
      m.y = m.ty;
    }
    m.x += (m.tx - m.x) * f;
    m.y += (m.ty - m.y) * f;
    // It presses harder while it moves and lets go when it rests.
    const want = m.tk * (now - m.moved < 140 ? 1 : 0.4);
    m.k += (want - m.k) * (1 - Math.exp(-dt * (want > m.k ? 7 : 2.2)));

    this.waves.forEach(w => (w.age += dt));
    this.waves = this.waves.filter(w => w.age < 1.5);

    const t = now / 1000;
    this.trail.unshift([t, this.x, this.y, this.r]);
    while (this.trail.length > 2 && t - this.trail[this.trail.length - 2][0] > PAST * STEP) this.trail.pop();
    const lag = this.remember(t);

    this.show(b);

    const still =
      gap < 0.04 &&
      Math.abs(this.vx) + Math.abs(this.vy) < 0.6 &&
      Math.abs(this.r - next.r) < 0.02 &&
      Math.abs(heavy - this.mass) < 0.05 &&
      lag < 0.05 &&
      !this.waves.length &&
      Math.abs(want - m.k) < 0.004 &&
      Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) < 0.2 &&
      now - m.moved > 200;
    if (!still) this.raf = requestAnimationFrame(this.frame);
    this.pace(dt);
  };

  /** Fills `past` with the way at even steps of time. Returns how far the oldest point is from the newest. */
  private remember(t: number) {
    const { trail, past } = this;
    let k = 0;
    for (let i = 0; i < PAST; i++) {
      const when = t - i * STEP;
      while (k < trail.length - 1 && trail[k + 1][0] > when) k++;
      const a = trail[k];
      const c = trail[Math.min(k + 1, trail.length - 1)];
      const f = a[0] === c[0] ? 0 : clamp((a[0] - when) / (a[0] - c[0]));
      for (let j = 0; j < 3; j++) past[i * 3 + j] = a[j + 1] + (c[j + 1] - a[j + 1]) * f;
    }
    const e = (PAST - 1) * 3;
    return Math.hypot(past[0] - past[e], past[1] - past[e + 1]) + Math.abs(past[2] - past[e + 2]);
  }

  private show(b: DOMRect) {
    const vh = window.innerHeight;
    const spare = vh * SPARE;
    const height = Math.min(vh + spare * 2, b.height + OVER * 2);
    const want = clamp(-b.top - spare, -OVER, Math.max(-OVER, b.height + OVER - height));
    const moved = Math.abs(want - this.top) > spare * 0.55 || !this.drawn;
    if (moved) this.top = Math.round(want);
    const size = `${this.w}|${height}|${this.dpr}`;
    const m = this.mouse;
    const key = [
      size,
      this.top,
      this.x.toFixed(2),
      this.y.toFixed(2),
      this.r.toFixed(2),
      this.mass.toFixed(2),
      this.past[39]?.toFixed(1),
      this.past[40]?.toFixed(1),
      m.k.toFixed(3),
      m.k > 0.01 ? m.x.toFixed(1) + m.y.toFixed(1) : '',
    ].join();
    if (key === this.drawn && !this.waves.length) return;
    if (!this.drawn.startsWith(size)) {
      this.canvas.style.height = `${height}px`;
      this.sheet.resize(this.w, height, this.dpr);
    }
    if (moved || !this.drawn) this.canvas.style.transform = `translateY(${this.top}px)`;
    this.drawn = key;

    let box: [number, number, number, number] | null = null;
    if (!this.waves.length) {
      const far = this.mass * 9.6;
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i < PAST; i++) {
        x0 = Math.min(x0, this.past[i * 3] - far);
        y0 = Math.min(y0, this.past[i * 3 + 1] - far);
        x1 = Math.max(x1, this.past[i * 3] + far);
        y1 = Math.max(y1, this.past[i * 3 + 1] + far);
      }
      if (m.k > 0.004) {
        x0 = Math.min(x0, m.x - 305);
        y0 = Math.min(y0, m.y - 305);
        x1 = Math.max(x1, m.x + 305);
        y1 = Math.max(y1, m.y + 305);
      }
      box = [x0, y0, x1 - x0, y1 - y0];
    }
    this.sheet.draw({
      top: this.top,
      past: this.past,
      mass: this.mass,
      point: m,
      waves: this.waves,
      edge: [this.w, this.plain ? -1e5 : 0, b.height, this.arc],
      box,
    });
  }

  /** A device that cannot keep up first gets fewer pixels, then the plain page. */
  private pace(dt: number) {
    if (import.meta.env.DEV) return;
    this.slow = clamp(this.slow + (dt > 0.03 ? 1 : -0.6), 0, 22);
    if (this.slow < 22) return;
    this.slow = 0;
    if (this.dpr > 1) this.dpr = 1;
    else this.onFail();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.wait);
    this.off.forEach(fn => fn());
    this.host.querySelectorAll('[data-held]').forEach(el => el.removeAttribute('data-held'));
    this.sheet.dispose();
  }
}
