import { useCallback, useEffect, useRef } from 'react';
import { useLang } from '@/i18n';
import type { Point } from '@/gl/horizon';
import type { Sky } from '@/gl/sky';
import { buzz, lerp, reducedMotion, smooth, span, useOnScreen, useProgress } from '@/lib/motion';
import { Moon, Telegram } from '@/components/site/icons';
import { Pull } from '@/components/site/text';

/** Minutes after midnight: where the clock starts and stops, and when each request arrives. */
const FROM = -13;
const TO = 418;
const LANDS = [52, 194, 338];
/** The part of the scroll in which the clock runs, and how long a request falls. */
const RUN = [0.05, 0.9] as const;
const FLY = 0.11;

const clock = (min: number) => {
  const m = (Math.round(min) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
const landing = (i: number) => lerp(RUN[0], RUN[1], (LANDS[i] - FROM) / (TO - FROM));

/**
 * One night of a business. The sky turns around the pole, the clock goes from evening to morning, and every request
 * is a star that falls into the owner's phone. Right after it the light half of the page rises.
 */
export function Night() {
  const { t } = useLang();
  const n = t.outcomes.night;
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef<HTMLTimeElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sky = useRef<Sky | null>(null);
  const size = useRef({ w: 1, h: 1, dpr: 1, goal: { x: 0, y: 0 } as Point });
  const progress = useRef(0);
  const idle = useRef(0);
  const near = useOnScreen(root, '50% 0px');
  const on = useOnScreen(root);

  const paint = useCallback(() => {
    const p = progress.current;
    const { w, h, goal } = size.current;
    // Every request comes from its own side of the sky, past the words.
    const starts = [
      { x: w * -0.04, y: h * 0.3 },
      { x: w * 1.03, y: h * 0.04 },
      { x: w * 0.12, y: h * -0.05 },
    ];
    const i = starts.findIndex((_, k) => p > landing(k) - FLY && p < landing(k));
    const hit = Number(root.current?.style.getPropertyValue('--hit')) || 0;
    sky.current?.draw({
      pole: w < 900 ? { x: w * 0.5, y: h * 0.4 } : { x: w * 0.36, y: h * 0.55 },
      turn: 0.6 + p * 1.35 + idle.current,
      trace: 0.002 + smooth(span(p, 0, 0.88)) * 0.6,
      dawn: smooth(span(p, 0.82, 1)),
      lamp: { x: goal.x, y: goal.y + 90, k: 0.12 + 0.95 * hit },
      fall: i < 0 ? null : { from: starts[i], to: goal, t: span(p, landing(i) - FLY, landing(i)) },
    });
  }, []);

  const draw = useCallback(
    (p: number) => {
      // The visitor's own phone feels a request arrive, too.
      if (LANDS.some((_, i) => progress.current < landing(i) && p >= landing(i) && p < landing(i) + 0.12)) buzz(18);
      progress.current = p;
      const el = root.current;
      if (!el || reducedMotion()) return;
      const text = clock(lerp(FROM, TO, span(p, ...RUN)));
      if (time.current && time.current.textContent !== text) time.current.textContent = text;
      const hit = Math.max(...LANDS.map((_, i) => (p < landing(i) ? 0 : 1 - span(p, landing(i), landing(i) + 0.1))));
      el.style.setProperty('--hit', hit.toFixed(3));
      el.style.setProperty('--shake', (Math.sin(hit * 30) * hit * hit).toFixed(3));
      el.style.setProperty('--dawn', smooth(span(p, 0.82, 1)).toFixed(3));
      el.dataset.morning = String(p > 0.86);
      list.current?.querySelectorAll('li').forEach((li, i) => (li.dataset.in = String(p >= landing(i))));
      paint();
    },
    [paint],
  );
  useProgress(root, draw);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !near) return;
    let dead = false;
    let ro: ResizeObserver | undefined;
    const fit = () => {
      const box = c.getBoundingClientRect();
      const r = phone.current!.getBoundingClientRect();
      const s = size.current;
      s.w = box.width;
      s.h = box.height;
      s.goal = { x: r.left - box.left + r.width / 2, y: r.top - box.top + 108 };
      sky.current?.resize(s.w, s.h, s.dpr);
      paint();
    };
    // Without WebGL the night is simply black.
    void import('@/gl/sky')
      .then(({ Sky }) => {
        if (dead) return;
        size.current.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        sky.current ??= new Sky(c);
        sky.current.onChange = paint;
        fit();
        ro = new ResizeObserver(fit);
        ro.observe(c);
      })
      .catch(() => undefined);
    return () => {
      dead = true;
      ro?.disconnect();
    };
  }, [near, paint]);

  // A browser keeps only so many GPU pictures alive, and the oldest one is the big hole itself.
  useEffect(
    () => () => {
      sky.current?.dispose();
      sky.current = null;
    },
    [],
  );

  // The sky never stands still, not even when nobody scrolls.
  useEffect(() => {
    if (!on || reducedMotion()) return;
    let raf = 0;
    let last = 0;
    let frames = 0;
    let slow = 0;
    let before = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      // A device that cannot keep up gets fewer pixels.
      slow = Math.max(0, slow + (before && now - before > 34 ? 1 : -0.5));
      before = now;
      if (slow > 40 && size.current.dpr > 1) {
        slow = 0;
        size.current.dpr = 1;
        sky.current?.resize(size.current.w, size.current.h, 1);
      }
      if (frames++ % 2) return;
      if (last) idle.current += Math.min(now - last, 80) * 0.000009;
      last = now;
      paint();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, paint]);

  return (
    <section ref={root} className="sky night solid" data-morning="false" data-own-cta="">
      <div className="sky-pin">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="wrap sky-grid">
          <div className="sky-text">
            <div className="sky-title">
              <Pull as="h3">{n.title}</Pull>
              <p className="t-2 sky-morning">
                {n.morning[0]}
                <br />
                {n.morning[1]}
              </p>
            </div>
            <p className="t-lead">{n.text}</p>
          </div>
          <time ref={time} className="t-num sky-clock" aria-hidden="true">
            {clock(FROM)}
          </time>
          <div ref={phone} className="sky-phone" role="group" aria-label={n.sample}>
            <div className="sky-glass">
              <p className="sky-mode">
                <Moon />
                {n.sleep}
              </p>
              <ul ref={list}>
                {n.feed.map((m, i) => (
                  <li key={m.head} data-in="true">
                    <div>
                      <article>
                        <i aria-hidden="true">
                          <Telegram />
                        </i>
                        <strong>{m.head}</strong> <time>{clock(LANDS[i])}</time>
                        <span>{m.body}</span>
                        <span>
                          {m.who}, +998 90 ··· ·· {42 + i * 13}
                        </span>
                      </article>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
