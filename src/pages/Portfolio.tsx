import { useLayoutEffect, useRef, useState } from 'react';
import { useLang } from '@/i18n';
import { CASES, type Kind } from '@/data/cases';
import { reducedMotion, useMedia } from '@/lib/motion';
import { track } from '@/lib/track';
import { CaseCard } from '@/components/site/CaseCard';
import { PageHead } from '@/components/site/PageHead';
import { ContactSection } from '@/sections/ContactSection';

const KINDS = [...new Set(CASES.map(c => c.kind))];

export default function Portfolio() {
  const { t } = useLang();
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
      <PageHead
        title={t.portfolio.title}
        lead={hover ? t.portfolio.lead : t.portfolio.leadTouch}
        scene="orbit"
        lit={kind ? shown.map(c => c.id) : undefined}
      >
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
            <CaseCard key={c.id} item={c} from="portfolio" eager={i === 0} />
          ))}
        </ul>
      </section>
      <ContactSection />
    </>
  );
}
