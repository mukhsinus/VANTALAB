import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useLang } from '@/i18n';
import { duration } from '@/i18n/format';
import { CASES, siteLabel, type Kind } from '@/data/cases';
import { A } from '@/lib/nav';
import { reducedMotion, useMedia } from '@/lib/motion';
import { track } from '@/lib/track';
import { ArrowOut } from '@/components/site/icons';
import { PageHead } from '@/components/site/PageHead';
import { Screens } from '@/components/site/Screens';
import { ContactSection } from '@/sections/ContactSection';

const KINDS = [...new Set(CASES.map(c => c.kind))];

export default function Portfolio() {
  const { t, lang } = useLang();
  const [kind, setKind] = useState<Kind | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const hover = useMedia('(hover: hover)');

  const pick = (k: Kind | null) => {
    const map = new Map<string, DOMRect>();
    grid.current?.querySelectorAll<HTMLElement>('li').forEach(li => map.set(li.dataset.id!, li.getBoundingClientRect()));
    before.current = map;
    setKind(k);
    track('portfolio_filter', { kind: k ?? 'all' });
  };

  // Cards fly from where they were to where they now belong; new ones grow out of nothing.
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || reducedMotion()) return;
    grid.current?.querySelectorAll<HTMLElement>('li').forEach(li => {
      const a = old.get(li.dataset.id!);
      const b = li.getBoundingClientRect();
      const from = a
        ? { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }
        : { transform: 'scale(0.7)', opacity: 0 };
      li.animate([from, { transform: 'none', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }, [kind]);

  const shown = CASES.filter(c => !kind || c.kind === kind);
  return (
    <>
      <PageHead title={t.portfolio.title} lead={hover ? t.portfolio.lead : t.portfolio.leadTouch} scene="orbit">
        <div className="filters" role="group" aria-label={t.portfolio.title}>
          {[null, ...KINDS].map(k => (
            <button key={k ?? 'all'} type="button" aria-pressed={kind === k} onClick={() => pick(k)}>
              {k ? t.kindsPlural[k] : t.portfolio.all}
              <span>{k ? CASES.filter(c => c.kind === k).length : CASES.length}</span>
            </button>
          ))}
        </div>
      </PageHead>
      <section className="solid night pgrid-box" aria-label={t.nav.work}>
        <ul ref={grid} className="wrap pgrid">
          {shown.map((c, i) => (
            <li key={c.id} data-id={c.id} className="pcase" style={{ '--tint': c.tint } as CSSProperties}>
              <A to={`/portfolio/${c.id}`} className="pcase-view" tabIndex={-1} aria-hidden="true">
                <Screens item={c} eager={i === 0} sizes="(min-width: 900px) 44vw, 60vw" phoneSizes="(min-width: 900px) 10vw, 20vw" />
              </A>
              <div className="pcase-text">
                <h2>
                  <A to={`/portfolio/${c.id}`} onClick={() => track('case_open', { id: c.id, from: 'portfolio' })}>
                    {c.name}
                  </A>
                </h2>
                <p className="pcase-kind">
                  {t.kinds[c.kind]}, {duration(t, c.term)}
                </p>
                <p className="pcase-line">{c.line[lang]}</p>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener"
                  className="link"
                  aria-label={`${siteLabel(c, t.work.live)}, ${c.name}`}
                  onClick={() => track('case_live', { id: c.id })}
                >
                  {siteLabel(c, t.work.live)}
                  <ArrowOut />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <ContactSection />
    </>
  );
}
