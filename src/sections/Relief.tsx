import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from '@/i18n';
import type { CaseId } from '@/data/cases';
import type { ServiceId } from '@/data/pricing';
import type { OfferText } from '@/content/types';
import { holeOnScreen, mixView, scene, stage, type View } from '@/gl/stage';
import { EMPTY } from '@/lib/brief';
import { glyphs, pull, redshift, type Glyph } from '@/lib/fall';
import { useKit } from '@/lib/kit';
import { clamp, lerp, reducedMotion, smooth, span, useOnScreen, useProgress } from '@/lib/motion';
import { useLit } from '@/components/site/PageHead';
import { Rich } from '@/components/site/Rich';

/** One line of the list. Its letters are copied the first time it is touched by the fall. */
class Line {
  private letters: Glyph[] = [];
  private on = false;
  constructor(
    private text: HTMLElement,
    private layer: HTMLElement,
  ) {}

  /**
   * @param rim radius of the opening in the page: inside it the ink turns into light
   * @param swirl how far around the hole a letter goes, in radians
   */
  draw(q: number, hole: { x: number; y: number; r: number }, rim: number, swirl: number) {
    const on = q > 0 && q < 1;
    if (on && !this.letters.length) this.letters = glyphs(this.text, this.layer, hole);
    if (on !== this.on) {
      this.on = on;
      this.letters.forEach(g => (g.el.style.visibility = on ? 'visible' : ''));
    }
    this.text.style.opacity = q > 0 ? '0' : '';
    if (!on) return;
    for (const g of this.letters) {
      const t = span(q, g.rank * 0.55, g.rank * 0.55 + 0.45);
      const r = pull(g, hole, t, 0.2, swirl);
      g.el.style.color = r > rim ? '' : redshift(span(r, rim * 0.72, hole.r));
      g.el.style.opacity = span(r, hole.r * 0.7, hole.r * 1.1).toFixed(3);
    }
  }

  reset() {
    this.letters.forEach(g => g.el.remove());
    this.letters = [];
    this.on = false;
    this.text.style.opacity = '';
  }
}

/** Parts of the scroll: the lines fall, the camera dives until the shadow fills the opening, the product opens. */
const FALLS = [0.05, 0.6] as const;
const DIVE = [0.56, 0.72] as const;
const OPEN = [0.71, 0.86] as const;

/**
 * The light page has a real opening in it, with the same black hole behind. What bothers the customer falls in,
 * and out of the darkness comes what replaces it. Without JavaScript or motion it is a list and a picture.
 */
export function Relief({ text, kind, lit }: { text: OfferText; kind: ServiceId; lit: CaseId[] }) {
  const { lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const after = useRef<HTMLDivElement>(null);
  const lines = useRef<Line[]>([]);
  const at = useRef({ x: 0, y: 0, r: 1, w: 1, h: 1, side: 0 });
  const progress = useRef(0);
  const rise = useRef(0);

  const kit = useKit(root);
  const on = useOnScreen(root, '4%');
  const [through, setThrough] = useState(true);
  const [shown, setShown] = useState(false);
  const sketch = useMemo(
    () => kit && kit.sketchOf({ ...EMPTY, kind, ...kit.applyLine({ ...EMPTY, kind }, text.demo) }),
    [kit, kind, text.demo],
  );

  // The GPU works only while the opening is open.
  const id = useRef({});
  const live = on && through;
  useLit(live, lit);
  useEffect(() => {
    if (!live) return;
    const key = id.current;
    stage.open(key);
    return () => stage.close(key);
  }, [live]);

  // One still page: the opening stays closed and the product is there from the start.
  useEffect(() => {
    if (!reducedMotion()) return;
    setThrough(false);
    setShown(true);
  }, []);

  const measure = useCallback(() => {
    if (!pin.current || !panel.current) return;
    const p = pin.current.getBoundingClientRect();
    const b = panel.current.getBoundingClientRect();
    const r = Math.min(b.width, b.height) / 2;
    at.current = {
      x: b.left - p.left + b.width / 2,
      y: b.top - p.top + b.height / 2,
      r,
      w: p.width,
      h: p.height,
      side: (b.width - r * 2) / 2,
    };
    pin.current.style.setProperty('--x', `${at.current.x.toFixed(1)}px`);
    pin.current.style.setProperty('--y', `${at.current.y.toFixed(1)}px`);
    pin.current.style.setProperty('--r', `${r.toFixed(1)}px`);
  }, []);

  /** Where the camera has to stand for the shadow to appear in the middle of the opening. */
  const through01 = useCallback((p: number): View => {
    const { x, y, r, w, h } = at.current;
    const base = scene('offer');
    // The distance at which the shadow is this large on the screen.
    const dist = (size: number) => 2.598 / Math.sin(Math.atan(size / (base.fov * h)));
    const near = smooth(span(p, 0, FALLS[1]));
    const dive = span(p, DIVE[0], DIVE[1]);
    return {
      ...base,
      dist: Math.exp(lerp(lerp(Math.log(dist(r * 0.23)), Math.log(dist(r * 0.36)), near), Math.log(dist(r * 1.5)), dive * dive)),
      el: lerp(38, 20, near),
      roll: lerp(-26, -8, near),
      ox: (x - w / 2) / h,
      oy: (h / 2 - y) / h,
      exp: lerp(0.62, 0.7, near),
      tiles: 1 - span(dive, 0.35, 0.95),
      gas: 1 - span(dive, 0.35, 0.95),
    };
  }, []);

  const draw = useCallback(
    (p: number) => {
      progress.current = p;
      if (!pin.current || !head.current || !after.current || !panel.current || reducedMotion()) return;
      const { x, y, r, h, side } = at.current;
      const view = through01(p);
      const k = rise.current;
      if (k > 0) stage.look(k < 1 ? mixView(scene('offer'), view, smooth(span(k, 0.1, 0.95))) : view, 11);
      const hole = { x, y, r: Math.min(r, holeOnScreen(view, at.current.w, h).r) };

      const all = lines.current;
      const step = (FALLS[1] - FALLS[0]) / (all.length + 0.9);
      // On a phone the hole is below the list: the lowest line goes first, so nothing flies over lines still being read.
      const below = at.current.w < 900;
      all.forEach((l, i) => {
        const n = below ? all.length - 1 - i : i;
        l.draw(span(p, FALLS[0] + n * step, FALLS[0] + (n + 1.9) * step), hole, r, below ? -0.9 : -2.5);
      });

      const gone = span(p, FALLS[1] - 0.06, FALLS[1] + 0.03);
      head.current.style.opacity = String(1 - gone);
      head.current.style.visibility = gone >= 1 ? 'hidden' : '';

      const open = smooth(span(p, OPEN[0], OPEN[1]));
      const dark = p >= OPEN[0];
      setThrough(!dark);
      setShown(p > DIVE[0] - 0.12);
      pin.current.dataset.dark = String(dark);
      panel.current.style.clipPath = `inset(0 ${(side * (1 - open)).toFixed(1)}px round ${lerp(r, Math.min(r, 34), open).toFixed(1)}px)`;
      panel.current.style.setProperty('--k', open.toFixed(4));

      const come = span(p, OPEN[0] + 0.03, OPEN[1]);
      after.current.style.opacity = String(smooth(come));
      after.current.style.transform = `translateY(${((1 - smooth(come)) * 2.2).toFixed(3)}rem)`;
      after.current.style.visibility = come > 0 ? 'visible' : 'hidden';
    },
    [through01],
  );

  useProgress(root, draw);
  // While the section rises from below, the camera flies from the head of the page to its place behind the opening.
  useProgress(
    root,
    p => {
      const share = root.current!.offsetHeight / window.innerHeight;
      const now = clamp(p * (share + 1));
      if (now === rise.current) return;
      rise.current = now;
      draw(progress.current);
    },
    'pass',
  );

  useEffect(() => {
    if (!list.current || !layer.current || reducedMotion()) return;
    const make = [...list.current.children].map(li => new Line(li as HTMLElement, layer.current!));
    lines.current = make;
    const again = () => {
      make.forEach(l => l.reset());
      measure();
      draw(progress.current);
    };
    again();
    const ro = new ResizeObserver(again);
    ro.observe(pin.current!);
    void document.fonts.ready.then(again);
    return () => {
      ro.disconnect();
      make.forEach(l => l.reset());
    };
  }, [measure, draw, lang, text]);

  return (
    <section ref={root} className="relief day" data-own-cta="">
      <div ref={pin} className="relief-pin" data-dark="false">
        <div className="relief-sky" aria-hidden="true" />
        <div className="wrap relief-grid">
          <div className="relief-side">
            <div ref={head} className="relief-now">
              <h2 className="t-2">{text.before.title}</h2>
              <ul ref={list}>
                {text.before.items.map(x => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div ref={after} className="relief-after">
              <h2 className="t-2">{text.before.after}</h2>
              <p className="t-lead">
                <Rich>{text.before.text}</Rich>
              </p>
            </div>
          </div>
          <div className="relief-place">
            <div ref={panel} className="relief-panel night" aria-hidden="true">
              <div>{kit && sketch && shown && <kit.Mini sketch={sketch} lang={lang} />}</div>
            </div>
          </div>
        </div>
        <div className="relief-rim" aria-hidden="true" />
        <div ref={layer} className="relief-fall" aria-hidden="true" />
      </div>
    </section>
  );
}
