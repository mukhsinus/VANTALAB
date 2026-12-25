import { useCallback, useEffect, useRef, type PointerEvent as ReactPointer } from 'react';
import { useLang } from '@/i18n';
import { CASES, DISC_ORDER, type Case } from '@/data/cases';
import { telegramLink } from '@/data/site';
import { holeOnScreen, mixView, scene, stage, type View } from '@/gl/stage';
import { A, useGo } from '@/lib/nav';
import { finePointer, lerp, reducedMotion, smooth, span, useMagnet, useProgress } from '@/lib/motion';
import { track } from '@/lib/track';
import { useStageWindow } from '@/components/site/StageCanvas';
import { Telegram } from '@/components/site/icons';
import posterWide from '@/assets/horizon/poster-wide.webp';
import posterTall from '@/assets/horizon/poster-tall.webp';

/** Scroll milestones of the pinned hero. */
const FALL = 0.44;
const HOLD = 0.68;

function cameraAt(p: number, start: View): View {
  if (p <= FALL) return mixView(start, scene('top'), smooth(span(p, 0.015, FALL)));
  const top = scene('top');
  // The camera never stops completely: it leans in while the text in the shadow is being read.
  const lean: View = { ...top, dist: top.dist * 0.93, roll: top.roll + 9 };
  if (p <= HOLD) return mixView(top, lean, span(p, FALL, HOLD));
  return mixView(lean, scene('dive'), smooth(span(p, HOLD, 0.97)));
}

interface Letter {
  el: HTMLSpanElement;
  x: number;
  y: number;
  /** 0 falls first, 1 falls last. */
  rank: number;
}

/**
 * The headline is swallowed letter by letter. Real glyph positions are read from the laid-out
 * heading, so kerning survives and the HTML stays plain text for search engines.
 */
class Fall {
  private letters: Letter[] = [];
  private on = false;
  constructor(
    private title: HTMLElement,
    private layer: HTMLElement,
  ) {}

  private build() {
    this.layer.textContent = '';
    this.letters = [];
    // Scrolled before the opening animation ended: glyphs must be measured at full width.
    this.title.getAnimations({ subtree: true }).forEach(a => a.finish());
    const box = this.layer.getBoundingClientRect();
    const css = getComputedStyle(this.title);
    this.layer.style.fontSize = css.fontSize;
    const lh = parseFloat(css.lineHeight);
    const range = document.createRange();
    const hole = holeOnScreen(scene('hero'), box.width, box.height);
    this.title.querySelectorAll('.ln').forEach(line => {
      const node = line.firstChild;
      if (!node?.textContent) return;
      [...node.textContent].forEach((ch, i) => {
        if (ch === ' ' || ch === '\u00a0') return;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        const el = document.createElement('span');
        el.textContent = ch;
        const x = r.left - box.left + r.width / 2;
        const y = r.top - box.top + r.height / 2;
        el.style.cssText = `left:${x}px;top:${y}px;width:${r.width}px;height:${lh}px;margin:${-lh / 2}px 0 0 ${-r.width / 2}px;line-height:${lh}px`;
        this.layer.appendChild(el);
        this.letters.push({ el, x, y, rank: Math.hypot(x - hole.x, y - hole.y) });
      });
    });
    [...this.letters].sort((a, b) => a.rank - b.rank).forEach((l, i, all) => (l.rank = i / Math.max(1, all.length - 1)));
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
    const w = this.layer.offsetWidth;
    const h = this.layer.offsetHeight;
    const hole = holeOnScreen(view, w, h);
    for (const l of this.letters) {
      const t = span(q, l.rank * 0.52, l.rank * 0.52 + 0.48);
      const e = t ** 2.3;
      const vx = l.x - hole.x;
      const vy = l.y - hole.y;
      const r = Math.hypot(vx, vy) * (1 - e);
      // Same direction as the disc turns; the closer, the faster.
      const turn = 2.7 * t ** 3;
      const a = Math.atan2(vy, vx) + turn;
      const x = hole.x + Math.cos(a) * r - l.x;
      const y = hole.y + Math.sin(a) * r - l.y;
      const size = lerp(1, 0.16, e);
      const pull = 1 + 1.5 * t ** 4;
      const deg = (a * 180) / Math.PI;
      const glyph = (turn * 180) / Math.PI - deg;
      l.el.style.transform =
        `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${deg.toFixed(2)}deg) ` +
        `scale(${(size * pull).toFixed(3)},${(size / Math.sqrt(pull)).toFixed(3)}) rotate(${glyph.toFixed(2)}deg)`;
      // Gravitational redshift: light climbing out of the well loses energy.
      const red = span(t, 0.45, 0.95);
      l.el.style.color = `rgb(${lerp(242, 214, red) | 0},${lerp(243, 40, red) | 0},${lerp(245, 62, red) | 0})`;
      l.el.style.opacity = String(span(r, hole.r * 0.72, hole.r * 1.08).toFixed(3));
    }
  }

  reset() {
    this.on = false;
    this.title.style.opacity = '';
    this.layer.style.visibility = 'hidden';
  }
}

const caseOnDisc = (layer: number): Case => CASES.find(c => c.id === DISC_ORDER[layer])!;

export function Hero() {
  const { t, lang, to } = useLang();
  const go = useGo();
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const fall = useRef<Fall | null>(null);
  const drag = useRef({ down: false, moved: 0, x: 0, raf: 0 });
  const magnet = useMagnet<HTMLAnchorElement>();
  const visible = useStageWindow(root, null);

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
    // Without WebGL or with reduced motion the hero is one calm screen.
    if (stage.ok === false || reducedMotion()) {
      stage.look(start());
      return;
    }
    const view = cameraAt(p, start());
    stage.look(view, 11);
    fall.current?.draw(span(p, 0.012, FALL + 0.02), view);

    const gone = span(p, 0.01, 0.13);
    if (sub.current) {
      sub.current.style.opacity = String(1 - gone);
      sub.current.style.transform = `translateY(${-gone * 28}px)`;
      sub.current.style.visibility = gone >= 1 ? 'hidden' : '';
    }
    if (hint.current) hint.current.style.opacity = String(1 - span(p, 0.01, 0.08));
    if (poster.current) poster.current.style.opacity = String(1 - span(p, 0.02, 0.3));
    if (core.current) {
      const inn = smooth(span(p, FALL - 0.07, FALL + 0.02));
      const out = span(p, HOLD, HOLD + 0.12);
      core.current.style.opacity = String(inn * (1 - out));
      core.current.style.transform = `scale(${(lerp(0.72, 1, inn) * (1 + out * out * 3.4)).toFixed(4)})`;
      core.current.style.visibility = inn > 0 && out < 1 ? 'visible' : 'hidden';
    }
  }, [start]);

  useProgress(root, draw);

  // Coming back to the page or to the top: the camera returns even if the scroll did not move.
  useEffect(() => {
    if (!visible || !root.current) return;
    const r = root.current.getBoundingClientRect();
    const pin = (root.current.firstElementChild as HTMLElement).offsetHeight;
    draw(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - pin))));
  }, [visible, draw, lang]);

  /* ── Плитки диска: навести, покрутить, открыть ── */
  const showTip = (x: number, y: number) => {
    const el = tip.current;
    const box = disc.current;
    if (!el || !box) return;
    const hit = stage.pick(x, y);
    stage.highlight(hit);
    box.style.cursor = hit ? 'pointer' : 'grab';
    el.dataset.on = String(!!hit);
    if (hit) {
      el.textContent = caseOnDisc(hit.layer).name;
      const r = box.getBoundingClientRect();
      const left = Math.min(r.width - el.offsetWidth - 16, x - r.left + 18);
      el.style.transform = `translate(${left}px,${y - r.top + 22}px)`;
    }
  };
  const move = (e: ReactPointer) => {
    const d = drag.current;
    if (d.down) {
      const dx = e.clientX - d.x;
      d.x = e.clientX;
      d.moved += Math.abs(dx);
      stage.push(-dx * 0.0042);
    }
    if (e.pointerType !== 'mouse' || d.raf) return;
    const { clientX, clientY } = e;
    d.raf = requestAnimationFrame(() => {
      d.raf = 0;
      showTip(clientX, clientY);
    });
  };
  const leave = () => {
    drag.current.down = false;
    stage.highlight(null);
    if (tip.current) tip.current.dataset.on = 'false';
  };
  const up = (e: ReactPointer) => {
    const d = drag.current;
    if (d.down && d.moved < 8) {
      const hit = stage.pick(e.clientX, e.clientY);
      if (hit) {
        const c = caseOnDisc(hit.layer);
        track('case_open', { id: c.id, from: 'disc' });
        void go(to(`/portfolio/${c.id}`));
      }
    }
    d.down = false;
  };

  return (
    <section ref={root} className="hero night" data-own-cta="">
      <div className="hero-pin">
        <div ref={poster} className="poster" aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={posterTall} />
            <img src={posterWide} alt="" decoding="async" {...{ fetchpriority: 'high' }} />
          </picture>
        </div>
        <div
          ref={disc}
          className="hero-disc"
          onPointerMove={move}
          onPointerLeave={leave}
          onPointerCancel={leave}
          onPointerDown={e => {
            drag.current = { ...drag.current, down: true, moved: 0, x: e.clientX };
          }}
          onPointerUp={up}
        />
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
        <div ref={layer} className="fall t-mega" aria-hidden="true" />
        <div ref={core} className="hero-core">
          <A to="/portfolio">
            <span className="t-num">{CASES.length}</span>
            <strong>{t.hero.inside}</strong>
            <span className="core-note">{t.hero.insideNote}</span>
          </A>
        </div>
        <div ref={tip} className="hero-tip" data-on="false" aria-hidden="true" />
      </div>
    </section>
  );
}
