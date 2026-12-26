import { useCallback, useEffect, useRef } from 'react';
import { useLang } from '@/i18n';
import { CASES } from '@/data/cases';
import { telegramLink } from '@/data/site';
import { cameraAt, FALL, HOLD } from '@/gl/path';
import { holeOnScreen, scene, stage, type View } from '@/gl/stage';
import { glyphs, pull, redshift, type Glyph } from '@/lib/fall';
import { A } from '@/lib/nav';
import { lerp, reducedMotion, smooth, span, useMagnet, useMedia, useProgress } from '@/lib/motion';
import { useSeat } from '@/lib/seat';
import { track } from '@/lib/track';
import { Disc } from '@/components/site/Disc';
import { SeatTag } from '@/components/site/SeatTag';
import { useStageWindow } from '@/components/site/StageCanvas';
import { Telegram } from '@/components/site/icons';
import posterWide from '@/assets/horizon/poster-wide.webp';
import posterTall from '@/assets/horizon/poster-tall.webp';

/** The headline is swallowed letter by letter. */
class Fall {
  private letters: Glyph[] = [];
  private on = false;
  constructor(
    private title: HTMLElement,
    private layer: HTMLElement,
  ) {}

  private build() {
    this.layer.textContent = '';
    // Scrolled before the opening animation ended: glyphs must be measured at full width.
    this.title.getAnimations({ subtree: true }).forEach(a => a.finish());
    const { offsetWidth: w, offsetHeight: h } = this.layer;
    this.letters = glyphs(this.title, this.layer, holeOnScreen(scene('hero'), w, h));
  }

  /** @param q 0..1 through the fall */
  draw(q: number, view: View) {
    const on = q > 0;
    if (on !== this.on) {
      this.on = on;
      if (on) this.build();
      this.title.style.opacity = on ? '0' : '';
      this.layer.style.visibility = on ? 'visible' : 'hidden';
    }
    if (!on) return;
    const hole = holeOnScreen(view, this.layer.offsetWidth, this.layer.offsetHeight);
    for (const g of this.letters) {
      const t = span(q, g.rank * 0.52, g.rank * 0.52 + 0.48);
      const r = pull(g, hole, t);
      g.el.style.color = redshift(span(t, 0.45, 0.95));
      g.el.style.opacity = span(r, hole.r * 0.72, hole.r * 1.08).toFixed(3);
    }
  }

  reset() {
    this.on = false;
    this.title.style.opacity = '';
    this.layer.style.visibility = 'hidden';
  }
}

export function Hero() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const fall = useRef<Fall | null>(null);
  /** How far the page has moved on after the hero let go, in screens. */
  const gone = useRef(0);
  const magnet = useMagnet<HTMLAnchorElement>();
  const visible = useStageWindow(root, null);
  const tall = useMedia('(max-aspect-ratio: 1/1)');
  const free = useSeat(visible, { at: tall ? 116 : 150, wait: 1300 });

  // On very short phones CSS moves the poster up and makes it smaller; the camera starts from the same place.
  const start = useCallback((): View => {
    const v = scene('hero');
    if (!poster.current) return v;
    const css = getComputedStyle(poster.current);
    const k = Number(css.getPropertyValue('--k')) || 1;
    return { ...v, dist: v.dist / k, oy: v.oy + (Number(css.getPropertyValue('--lift')) || 0) };
  }, []);

  useEffect(() => {
    if (!title.current || !layer.current) return;
    const f = new Fall(title.current, layer.current);
    fall.current = f;
    const again = () => f.reset();
    window.addEventListener('resize', again);
    return () => {
      window.removeEventListener('resize', again);
      f.reset();
    };
  }, [lang]);

  const draw = useCallback((p: number) => {
    // The page changed its height while the hero is far above: the camera belongs to another section now.
    if (gone.current >= 1) return;
    // Without WebGL or with reduced motion the hero is one calm screen.
    if (stage.ok === false || reducedMotion()) {
      stage.look(start());
      return;
    }
    const view = cameraAt(p, start());
    // The line of light belongs to the page now and leaves together with it.
    stage.look({ ...view, oy: view.oy + gone.current * 0.9 }, gone.current ? 22 : 11);
    fall.current?.draw(span(p, 0.012, FALL + 0.02), view);

    const off = span(p, 0.01, 0.13);
    if (sub.current) {
      sub.current.style.opacity = String(1 - off);
      sub.current.style.transform = `translateY(${-off * 28}px)`;
      sub.current.style.visibility = off >= 1 ? 'hidden' : '';
    }
    const early = 1 - span(p, 0.01, 0.08);
    if (hint.current) hint.current.style.opacity = String(early);
    if (tag.current) {
      tag.current.style.opacity = String(early);
      tag.current.style.display = early ? '' : 'none';
    }
    if (poster.current) poster.current.style.opacity = String(1 - span(p, 0.02, 0.3));
    if (core.current) {
      const inn = smooth(span(p, FALL - 0.07, FALL + 0.02));
      const out = span(p, HOLD, HOLD + 0.08);
      core.current.style.opacity = String(inn * (1 - out));
      core.current.style.transform = `scale(${(lerp(0.72, 1, inn) * (1 + out * out * 3.4)).toFixed(4)})`;
      core.current.style.visibility = inn > 0 && out < 1 ? 'visible' : 'hidden';
    }
  }, [start]);

  useProgress(root, draw);
  useProgress(
    root,
    p => {
      const share = root.current!.offsetHeight / window.innerHeight;
      const now = Math.max(0, p * (share + 1) - share);
      if (now === gone.current) return;
      gone.current = now;
      draw(1);
    },
    'pass',
  );

  // Coming back to the page or to the top: the camera returns even if the scroll did not move.
  useEffect(() => {
    if (!visible || !root.current) return;
    const r = root.current.getBoundingClientRect();
    const pin = (root.current.firstElementChild as HTMLElement).offsetHeight;
    draw(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - pin))));
  }, [visible, draw, lang]);

  return (
    <section ref={root} className="hero night" data-own-cta="">
      <div className="hero-pin">
        <div ref={poster} className="poster" aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={posterTall} />
            <img src={posterWide} alt="" decoding="async" {...{ fetchpriority: 'high' }} />
          </picture>
        </div>
        <Disc from="disc" />
        <div className="wrap hero-copy">
          <h1 ref={title} className="t-mega hero-title">
            {t.hero.title.map((line, i) => (
              <span key={line} className="ln" style={{ animationDelay: `${i * 90}ms` }}>
                {i < t.hero.title.length - 1 ? `${line} ` : line}
              </span>
            ))}
          </h1>
          <div ref={sub} className="hero-sub">
            <p className="t-lead">{t.hero.lead}</p>
            <div className="hero-cta">
              <A ref={magnet} to="/#estimate" className="btn">
                {t.cta.estimate}
              </A>
              <a
                className="btn btn-line hero-tg"
                href={telegramLink(t.cta.greeting)}
                target="_blank"
                rel="noopener"
                onClick={() => track('telegram', { from: 'hero' })}
              >
                <Telegram />
                <span>{t.cta.telegram}</span>
              </a>
            </div>
          </div>
        </div>
        <p ref={hint} className="hero-hint">
          <span className="hint-fine">{t.hero.disc}</span>
          <span className="hint-touch">{t.hero.discTouch}</span>
        </p>
        <div ref={tag}>
          <SeatTag on={visible} free={free} from={tall ? 72 : 119} to={tall ? 126 : 170} under={tall} place="hero" />
        </div>
        <div ref={layer} className="fall" aria-hidden="true" />
        <div ref={core} className="hero-core">
          <A to="/portfolio">
            <span className="t-num">{CASES.length}</span>
            <strong>{t.hero.inside}</strong>
            <span className="core-note">{t.hero.insideNote}</span>
          </A>
        </div>
      </div>
    </section>
  );
}
