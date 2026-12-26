import { type CSSProperties } from 'react';
import { useLang } from '@/i18n';
import { duration } from '@/i18n/format';
import { siteLabel, type Case } from '@/data/cases';
import { A } from '@/lib/nav';
import { track } from '@/lib/track';
import { ArrowOut } from './icons';
import { Screens } from './Screens';

/** Проект в списке: превью листается под курсором, а при нажатии перелетает в шапку кейса. */
export function CaseCard({
  item: c,
  from,
  eager = false,
  as: H = 'h2',
}: {
  item: Case;
  from: string;
  eager?: boolean;
  as?: 'h2' | 'h3';
}) {
  const { t, lang } = useLang();
  return (
    <li data-id={c.id} className="pcase" style={{ '--tint': c.tint } as CSSProperties}>
      <A to={`/portfolio/${c.id}`} className="pcase-view" tabIndex={-1} aria-hidden="true">
        <Screens item={c} eager={eager} sizes="(min-width: 900px) 44vw, 60vw" phoneSizes="(min-width: 900px) 10vw, 20vw" />
      </A>
      <div className="pcase-text">
        <H>
          <A to={`/portfolio/${c.id}`} onClick={() => track('case_open', { id: c.id, from })}>
            {c.name}
          </A>
        </H>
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
  );
}
