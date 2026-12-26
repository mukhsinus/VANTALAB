import Lenis from 'lenis';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export const isClient = typeof window !== 'undefined';
export const useIsoLayoutEffect = isClient ? useLayoutEffect : useEffect;

const query = (q: string) => isClient && window.matchMedia(q).matches;
export const reducedMotion = () => query('(prefers-reduced-motion: reduce)');
export const finePointer = () => query('(hover: hover) and (pointer: fine)');

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** A short tap in the hand, where the phone can do it and the page has already been touched. */
export const buzz = (ms: number | number[]) => {
  if (navigator.userActivation?.hasBeenActive && !reducedMotion()) navigator.vibrate?.(ms);
};

/** React 18 does not know `inert` yet, so it is spread as a plain attribute: no focus, no clicks, no screen reader. */
export const inert = (on: boolean): object => (on ? { inert: '' } : {});

/* ───────── Один цикл прокрутки на весь сайт ───────── */

interface Track {
  el: HTMLElement;
  mode: 'pin' | 'pass';
  fn: (p: number) => void;
  top: number;
  height: number;
  view: number;
  last: number;
}

const tracks = new Set<Track>();
const listeners = new Set<(y: number, v: number) => void>();
let raf = 0;
let lastY = 0;
let lenis: Lenis | null = null;

function measure(t: Track) {
  const r = t.el.getBoundingClientRect();
  t.top = r.top + window.scrollY;
  t.height = r.height;
  // Mobile browsers resize the viewport while scrolling; the sticky child keeps its own height.
  t.view = t.mode === 'pin' ? (t.el.firstElementChild as HTMLElement).offsetHeight : window.innerHeight;
}

function run() {
  raf = 0;
  const y = window.scrollY;
  const v = y - lastY;
  lastY = y;
  for (const t of tracks) {
    // The page has just been replaced, its effects are cleaned up a moment later.
    if (!t.el.isConnected) continue;
    const p =
      t.mode === 'pin'
        ? clamp((y - t.top) / Math.max(1, t.height - t.view))
        : clamp((y + t.view - t.top) / (t.height + t.view));
    if (Math.abs(p - t.last) > 1e-5) {
      t.last = p;
      t.fn(p);
    }
  }
  listeners.forEach(fn => fn(y, v));
}

const schedule = () => {
  if (!raf) raf = requestAnimationFrame(run);
};

function remeasure() {
  tracks.forEach(measure);
  tracks.forEach(t => (t.last = -1));
  schedule();
}

/** Starts smooth scrolling where a mouse is used; touch keeps its native physics. */
export function startScroll(): () => void {
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', remeasure);
  const ro = new ResizeObserver(remeasure);
  ro.observe(document.body);
  let loop = 0;
  if (finePointer() && !reducedMotion()) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: false });
    lenis.on('scroll', () => {
      cancelAnimationFrame(raf);
      run();
    });
    const tick = (now: number) => {
      lenis?.raf(now);
      loop = requestAnimationFrame(tick);
    };
    loop = requestAnimationFrame(tick);
  }
  return () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', remeasure);
    ro.disconnect();
    cancelAnimationFrame(loop);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(target: number | HTMLElement, opts: { instant?: boolean; offset?: number } = {}) {
  const offset = opts.offset ?? 0;
  if (lenis) {
    // Right after a page change Lenis still remembers how long the previous page was.
    if (opts.instant) lenis.resize();
    lenis.scrollTo(target, { immediate: opts.instant, force: true, offset, duration: opts.instant ? undefined : 1.3 });
    return;
  }
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: opts.instant || reducedMotion() ? 'instant' : 'smooth' });
}

export function lockScroll(on: boolean) {
  if (on) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = on ? 'hidden' : '';
}

/**
 * Progress of an element through the viewport, 0..1.
 * `pin`: from the moment its sticky child locks until it lets go. `pass`: from entering to leaving.
 */
export function useProgress(ref: RefObject<HTMLElement>, fn: (p: number) => void, mode: Track['mode'] = 'pin') {
  const latest = useRef(fn);
  latest.current = fn;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const t: Track = { el, mode, fn: p => latest.current(p), top: 0, height: 1, view: 1, last: -1 };
    measure(t);
    tracks.add(t);
    schedule();
    return () => void tracks.delete(t);
  }, [ref, mode]);
}

/** Calls back on every frame in which the page moved. */
export function onScroll(fn: (y: number, v: number) => void) {
  listeners.add(fn);
  schedule();
  return () => void listeners.delete(fn);
}

export function useScroll(fn: (y: number, v: number) => void) {
  const latest = useRef(fn);
  latest.current = fn;
  useEffect(() => onScroll((y, v) => latest.current(y, v)), []);
}

/* ───────── Появление в кадре ───────── */

const seen = new WeakMap<Element, (on: boolean) => void>();
let io: IntersectionObserver | null = null;

function observe(el: Element, fn: (on: boolean) => void) {
  io ??= new IntersectionObserver(
    entries => entries.forEach(e => seen.get(e.target)?.(e.isIntersecting)),
    { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
  );
  seen.set(el, fn);
  io.observe(el);
  return () => {
    seen.delete(el);
    io?.unobserve(el);
  };
}

/** Marks the element with `data-in` once it is seen; CSS does the rest. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observe(el, on => {
      if (!on) return;
      el.dataset.in = '';
      seen.delete(el);
      io?.unobserve(el);
    });
  }, []);
  return ref;
}

export function useOnScreen(ref: RefObject<Element>, margin = '0px'): boolean {
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin });
    o.observe(el);
    return () => o.disconnect();
  }, [ref, margin]);
  return on;
}

/** Follows a media query after hydration; the server always answers `false`. */
export function useMedia(q: string): boolean {
  const [on, set] = useState(false);
  useIsoLayoutEffect(() => {
    const m = window.matchMedia(q);
    const sync = () => set(m.matches);
    sync();
    m.addEventListener('change', sync);
    return () => m.removeEventListener('change', sync);
  }, [q]);
  return on;
}

/** The button leans towards the pointer, as if it had a little mass. */
export function useMagnet<T extends HTMLElement>(strength = 0.22) {
  const ref = useRef<T>(null);
  const move = useCallback(
    (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    },
    [strength],
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reducedMotion()) return;
    const leave = () => (el.style.transform = '');
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [move]);
  return ref;
}
