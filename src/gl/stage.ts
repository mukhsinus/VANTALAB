import atlasUrl from '@/assets/horizon/atlas.webp';
import { lay, type Card } from '@/lib/flight';
import { clamp, lerp, reducedMotion } from '@/lib/motion';
import type { Hit, Horizon, Point, View } from './horizon';
import { OWN } from './shader';

export type { Hit, Point, View };
export { OWN };
export type SceneName = 'hero' | 'top' | 'inside' | 'orbit' | 'offer' | 'far' | 'edge' | 'contact' | 'lost';

/**
 * Where the camera stands for each part of the site. `wide` is a desktop, `tall` a phone;
 * everything in between is interpolated. Offsets are in viewport heights from the centre.
 */
export const SCENES: Record<SceneName, { wide: View; tall: View }> = {
  hero: {
    wide: { dist: 18, el: 13.5, roll: -19, fov: 1.35, ox: 0.37, oy: 0.08, tiles: 1, gas: 1, exp: 0.62, fall: 0, look: 0 },
    tall: { dist: 27, el: 15, roll: -22, fov: 1.35, ox: 0, oy: 0.2, tiles: 1, gas: 1, exp: 0.62, fall: 0, look: 0 },
  },
  top: {
    wide: { dist: 15.4, el: 74, roll: -4, fov: 1.35, ox: 0, oy: 0, tiles: 1, gas: 1, exp: 0.6, fall: 0, look: 0 },
    tall: { dist: 21.5, el: 74, roll: -4, fov: 1.35, ox: 0, oy: 0.02, tiles: 1, gas: 1, exp: 0.6, fall: 0, look: 0 },
  },
  inside: {
    // Behind the horizon, looking back at the sky: everything outside has shrunk to one line of light.
    wide: { dist: 0.03, el: 82, roll: 0, fov: 0.92, ox: 0, oy: 0, tiles: 1, gas: 1, exp: 0.6, fall: 1, look: 72 },
    tall: { dist: 0.03, el: 82, roll: 0, fov: 0.8, ox: 0, oy: 0, tiles: 1, gas: 1, exp: 0.6, fall: 1, look: 72 },
  },
  orbit: {
    wide: { dist: 19, el: 34, roll: 11, fov: 1.35, ox: 0.44, oy: 0.12, tiles: 1, gas: 0.9, exp: 0.5, fall: 0, look: 0 },
    tall: { dist: 31, el: 32, roll: 14, fov: 1.35, ox: 0.1, oy: 0.3, tiles: 1, gas: 0.9, exp: 0.42, fall: 0, look: 0 },
  },
  offer: {
    // Long headings: the disc steps aside.
    wide: { dist: 21.5, el: 31, roll: -15, fov: 1.35, ox: 0.55, oy: 0.1, tiles: 1, gas: 0.9, exp: 0.52, fall: 0, look: 0 },
    tall: { dist: 31, el: 32, roll: -16, fov: 1.35, ox: 0.1, oy: 0.3, tiles: 1, gas: 0.9, exp: 0.42, fall: 0, look: 0 },
  },
  far: {
    // Reading pages: the hole is a small quiet thing far away.
    wide: { dist: 44, el: 21, roll: -24, fov: 1.35, ox: 0.5, oy: 0.17, tiles: 1, gas: 0.9, exp: 0.52, fall: 0, look: 0 },
    tall: { dist: 58, el: 24, roll: -24, fov: 1.35, ox: 0.06, oy: 0.27, tiles: 1, gas: 0.9, exp: 0.46, fall: 0, look: 0 },
  },
  edge: {
    // The near edge of the disc passes over the form and carries the visitor's own tile.
    wide: { dist: 14.5, el: 12, roll: -6, fov: 1.35, ox: 0.38, oy: 0.4, tiles: 1, gas: 1, exp: 0.52, fall: 0, look: 0 },
    tall: { dist: 20, el: 22, roll: -7, fov: 1.35, ox: 0, oy: 0.33, tiles: 1, gas: 1, exp: 0.52, fall: 0, look: 0 },
  },
  contact: {
    // The same view on the contact page, a little lower: there the menu is in front of it.
    wide: { dist: 16, el: 12, roll: -6, fov: 1.35, ox: 0.39, oy: 0.3, tiles: 1, gas: 1, exp: 0.52, fall: 0, look: 0 },
    tall: { dist: 22, el: 22, roll: -7, fov: 1.35, ox: 0, oy: 0.35, tiles: 1, gas: 1, exp: 0.52, fall: 0, look: 0 },
  },
  lost: {
    wide: { dist: 10, el: 24, roll: -10, fov: 1.35, ox: 0.37, oy: -0.02, tiles: 0.9, gas: 1, exp: 0.46, fall: 0, look: 0 },
    tall: { dist: 17, el: 26, roll: -14, fov: 1.35, ox: 0, oy: 0.215, tiles: 0.9, gas: 1, exp: 0.46, fall: 0, look: 0 },
  },
};

const KEYS: (keyof View)[] = ['dist', 'el', 'roll', 'fov', 'ox', 'oy', 'tiles', 'gas', 'exp', 'fall', 'look'];

export function mixView(a: View, b: View, t: number): View {
  const out = {} as View;
  for (const k of KEYS) out[k] = lerp(a[k], b[k], t);
  // Distance feels even only when it changes geometrically.
  out.dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t));
  return out;
}

export function scene(name: SceneName): View {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const s = SCENES[name];
  return mixView(s.tall, s.wide, clamp((aspect - 0.62) / (1.45 - 0.62)));
}

/** Centre and radius of the shadow on screen, in CSS pixels. */
export function holeOnScreen(v: View, w: number, h: number) {
  const sin = Math.min(0.96, (2.598 * Math.sqrt(1 - 1 / v.dist)) / v.dist);
  return { x: w / 2 + v.ox * h, y: h / 2 - v.oy * h, r: (v.fov * sin * h) / Math.sqrt(1 - sin * sin) };
}

/**
 * One black hole for the whole site. Pages do not own it: they only say where to look from,
 * so moving between pages is a camera flight and never a reload.
 */
class Stage {
  private h: Horizon | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private view: View | null = null;
  private windows = new Set<object>();
  private closedAt = -1e9;
  /** Nobody has been watching for a while: the next look is a cut, not a flight. */
  cold = false;
  /** `null` until we know whether this device can draw it. */
  ok: boolean | null = null;
  private pic: HTMLCanvasElement | null = null;
  private held: number | null = null;
  private lights = new Map<object, number[]>();
  private watchers = new Set<() => void>();

  /** @param instant the poster is already on screen, so appear exactly as it looks, without ignition */
  async mount(canvas: HTMLCanvasElement, instant: boolean): Promise<() => void> {
    this.canvas = canvas;
    const { Horizon } = await import('./horizon');
    if (this.canvas !== canvas) return () => undefined;
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    try {
      this.h = new Horizon(canvas, this.view ?? scene('hero'), {
        still: reducedMotion(),
        low: small || memory <= 4,
        instant,
        onLit: () => {
          this.ok = true;
          document.documentElement.classList.add('lit', 'calm');
        },
        // The GPU dropped the scene, as phones do to a page in the background. The poster covers until it is back.
        onDark: () => {
          this.ok = null;
          document.documentElement.classList.remove('lit');
        },
      });
    } catch {
      this.ok = false;
      document.documentElement.classList.add('no-gl', 'calm');
      return () => undefined;
    }
    this.h.onFrame = () => this.watchers.forEach(fn => fn());
    if (this.pic) this.h.seat(this.pic);
    this.h.hold(this.held);
    this.relight();
    this.sync();
    // If the pictures cannot be downloaded at all, the poster simply stays.
    this.h.load(atlasUrl).catch(() => undefined);

    const resize = () => this.h?.resize();
    const visible = () => this.sync();
    const point = (e: PointerEvent) => {
      if (e.pointerType === 'mouse')
        this.h?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('pointermove', point, { passive: true });
    return () => {
      ro.disconnect();
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('pointermove', point);
      this.h?.dispose();
      this.h = null;
      this.canvas = null;
    };
  }

  private sync() {
    this.h?.setActive(this.windows.size > 0 && !document.hidden);
  }

  look(view: View, ease?: number) {
    this.view = view;
    this.h?.setView(view, this.cold ? Infinity : ease);
    this.cold = false;
  }

  /** Sections with a transparent background call this while visible. With none open the GPU rests. */
  open(id: object) {
    if (!this.windows.size && performance.now() - this.closedAt > 700) this.cold = true;
    this.windows.add(id);
    this.sync();
  }
  close(id: object) {
    this.windows.delete(id);
    if (!this.windows.size) this.closedAt = performance.now();
    this.sync();
  }

  /** Where the shadow is on the screen now, or the middle of the screen if nobody looks at it. */
  hole() {
    const [w, h] = [window.innerWidth, window.innerHeight];
    const seen = this.view && this.windows.size > 0 && this.view.fall < 0.5;
    return seen ? holeOnScreen(this.view!, w, h) : { x: w / 2, y: h / 2, r: 0 };
  }

  pick(x: number, y: number): Hit | null {
    return this.h?.pick(x, y) ?? null;
  }
  highlight(hit: Hit | null) {
    this.h?.highlight(hit);
  }
  push(dx: number) {
    this.h?.push(dx);
  }

  /** Puts the visitor's picture into the disc, at first into the place that stands at this angle. */
  seat(pic: HTMLCanvasElement, at?: number) {
    this.pic = pic;
    this.h?.seat(pic, at);
  }
  /** Turns the disc so that the visitor's tile stands at this angle, and keeps it there. */
  hold(at: number | null) {
    this.held = at;
    this.h?.hold(at);
  }
  flash() {
    this.h?.flash();
  }
  /** Leaves only these projects lit for as long as this part of the page asks for it. */
  light(who: object, layers: number[] | null) {
    if (layers) this.lights.set(who, layers);
    else this.lights.delete(who);
    this.relight();
  }
  private relight() {
    this.h?.light([...this.lights.values()].pop() ?? null);
  }
  spot(u?: number, v?: number) {
    return this.h?.spot(u, v) ?? null;
  }
  /** The tile under the pointer as a loose picture, ready to be laid exactly over the place where it is seen. */
  async card(hit: Hit): Promise<Card> {
    const pic = await this.h!.picture(hit.layer);
    pic.className = 'flyer';
    return () => {
      const at = this.h?.corners(hit);
      if (!at) return null;
      pic.style.transform = lay(pic.width, pic.height, at);
      return { pic, at };
    };
  }
  /** Calls back after every drawn frame. */
  watch(fn: () => void) {
    this.watchers.add(fn);
    return () => void this.watchers.delete(fn);
  }
}

export const stage = new Stage();
