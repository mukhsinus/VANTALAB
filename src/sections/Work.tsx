import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { useLang } from '@/i18n';
import { duration } from '@/i18n/format';
import { caseById, CASES, FEATURED, siteLabel, type Case } from '@/data/cases';
import { A } from '@/lib/nav';
import { clamp, reducedMotion, scrollToTarget, smooth, span, useProgress } from '@/lib/motion';
import { track } from '@/lib/track';
import { ArrowOut, ArrowRight } from '@/components/site/icons';
import { Pull, Rise } from '@/components/site/text';
import { Screens } from '@/components/site/Screens';

const ITEMS = FEATURED.map(id => caseById(id)!);
const N = ITEMS.length;
/** Degrees between neighbours on the wheel. */
const STEP = 31;
/** Pause before the first turn and after the last one, in steps. */
const REST = 0.3;

const rawAt = (p: number) => p * (N - 1 + REST * 2) - REST;
const pinned = () => window.matchMedia('(min-width: 1000px)').matches && !reducedMotion();

/** The wheel rests on each project, then turns to the next. */
function wheelAt(raw: number) {
  const r = clamp(raw, 0, N - 1);
  const i = Math.min(N - 2, Math.floor(r));
  return i + smooth(span(r - i, REST, 1 - REST));
}

function Facts({ item }: { item: Case }) {
  const { t, lang } = useLang();
  const top = item.figures?.slice(0, 2) ?? [];
  return (
    <dl className="facts">
      <div>
        <dt>{t.work.term}</dt>
        <dd>{duration(t, item.term)}</dd>
      </div>
      {top.map(f => (
        <div key={f.label.en}>
          <dt>{f.label[lang]}</dt>
          <dd>{typeof f.value === 'string' ? f.value : f.value[lang]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Work() {
  const { t, lang } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const active = useRef(-1);

  const draw = useCallback((p: number) => {
    const el = root.current;
    if (!el || !list.current) return;
    if (!pinned()) return;
    const raw = rawAt(p);
    const pos = wheelAt(raw);
    const now = Math.round(pos);
    [...list.current.children].forEach((node, i) => {
      const li = node as HTMLElement;
      const d = i - pos;
      const near = Math.abs(d) < 1.6;
      li.style.visibility = near ? 'visible' : 'hidden';
      if (!near) return;
      li.style.setProperty('--a', `${(d * STEP).toFixed(3)}deg`);
      li.style.setProperty('--d', d.toFixed(4));
      li.style.setProperty('--k', (1 - span(Math.abs(d), 0.06, 0.46)).toFixed(4));
      li.style.setProperty('--s', span(raw, i - 0.42, i + 0.42).toFixed(4));
    });
    if (now !== active.current) {
      active.current = now;
      [...list.current.children].forEach((li, i) => ((li as HTMLElement).dataset.active = String(i === now)));
      el.dataset.at = String(now);
      el.style.setProperty('--tint', ITEMS[now].tint);
      el.querySelectorAll('.wheel-dots button').forEach((b, i) =>
        b.setAttribute('aria-current', i === now ? 'true' : 'false'),
      );
    }
  }, []);
  useProgress(root, draw);

  // Leaving the pinned layout (rotation, narrow window) must not keep half-turned cards.
  useEffect(() => {
    const m = window.matchMedia('(min-width: 1000px)');
    const clean = () => {
      active.current = -1;
      [...(list.current?.children ?? [])].forEach(li => (li as HTMLElement).style.removeProperty('visibility'));
    };
    m.addEventListener('change', clean);
    return () => m.removeEventListener('change', clean);
  }, []);

  const goTo = (i: number) => {
    const el = root.current;
    if (!el || !pinned()) return;
    const room = el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + ((i + REST) / (N - 1 + REST * 2)) * room);
  };

  return (
    <section className="work night solid" aria-labelledby="work-title">
      <div className="wrap work-head">
        <Pull id="work-title">{t.work.title}</Pull>
        <Rise as="p" className="t-lead" delay={120}>
          {t.work.lead}
        </Rise>
      </div>

      <div ref={root} className="wheel" style={{ '--n': N, '--tint': ITEMS[0].tint } as CSSProperties}>
        <div className="wheel-pin">
          <div className="wheel-bg" aria-hidden="true">
            <div className="wheel-glow" />
            <div className="wheel-orbit" />
          </div>
          <ol ref={list} className="wheel-list">
            {ITEMS.map((item, i) => (
              <li
                key={item.id}
                className="wcase"
                style={{ '--tint': item.tint } as CSSProperties}
                onFocus={e => {
                  if ((e.currentTarget as HTMLElement).dataset.active === 'false' && e.target.matches(':focus-visible')) goTo(i);
                }}
              >
                <div className="wcase-text">
                  <h3>{item.name}</h3>
                  <p>{item.line[lang]}</p>
                  <Facts item={item} />
                  <div className="wcase-links">
                    <A to={`/portfolio/${item.id}`} className="btn" onClick={() => track('case_open', { id: item.id, from: 'wheel' })}>
                      {t.work.open}
                      <ArrowRight />
                    </A>
                    <a
                      href={item.url}
                      aria-label={`${siteLabel(item, t.work.live)}, ${item.name}`}
                      target="_blank"
                      rel="noopener"
                      className="link"
                      onClick={() => track('case_live', { id: item.id })}
                    >
                      {siteLabel(item, t.work.live)}
                      <ArrowOut />
                    </a>
                  </div>
                </div>
                <A
                  to={`/portfolio/${item.id}`}
                  className="wcase-view"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={() => track('case_open', { id: item.id, from: 'wheel-image' })}
                >
                  <Screens item={item} short />
                </A>
              </li>
            ))}
          </ol>
          <div className="wheel-dots">
            {ITEMS.map((item, i) => (
              <button key={item.id} type="button" aria-label={item.name} title={item.name} onClick={() => goTo(i)}>
                <span />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap work-all">
        <A to="/portfolio" className="btn btn-line">
          {t.work.all}
          <span className="tabular-nums opacity-60">{CASES.length}</span>
        </A>
      </div>
    </section>
  );
}
