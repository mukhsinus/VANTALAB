import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { filled } from '@/content';
import type { Block } from '@/content/types';
import { useLang } from '@/i18n';
import { A } from '@/lib/nav';
import { track } from '@/lib/track';

const MARK = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;

/** Строка с короткой разметкой из src/content: ссылки, важное, цены из прайса. */
export function Rich({ children }: { children: string }) {
  const { t } = useLang();
  const text = filled(t, children);
  const out: ReactNode[] = [];
  let from = 0;
  for (const m of text.matchAll(MARK)) {
    if (m.index! > from) out.push(text.slice(from, m.index));
    const [, label, href, strong] = m;
    out.push(
      strong ? (
        <strong key={m.index}>{strong}</strong>
      ) : href.startsWith('/') ? (
        <A key={m.index} to={href} className="in-link">
          {label}
        </A>
      ) : (
        <a key={m.index} href={href} target="_blank" rel="noopener" className="in-link">
          {label}
        </a>
      ),
    );
    from = m.index! + m[0].length;
  }
  out.push(text.slice(from));
  return <>{out}</>;
}

function Copy({ text }: { text: string }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(false), 3000);
    return () => clearTimeout(id);
  }, [done]);
  return (
    <div className="copy">
      <pre>{text}</pre>
      <button
        type="button"
        className="btn"
        onClick={() => {
          track('copy');
          navigator.clipboard?.writeText(text).then(
            () => setDone(true),
            () => undefined,
          );
        }}
      >
        <span aria-live="polite">{done ? t.proof.copied : t.guides.copy}</span>
      </button>
    </div>
  );
}

export function Blocks({ body }: { body: Block[] }) {
  return (
    <>
      {body.map((b, i) => {
        if (typeof b === 'string')
          return (
            <p key={i}>
              <Rich>{b}</Rich>
            </p>
          );
        if ('list' in b || 'steps' in b) {
          const items = 'list' in b ? b.list : b.steps;
          const Tag = 'list' in b ? 'ul' : 'ol';
          return (
            <Tag key={i}>
              {items.map(x => (
                <li key={x}>
                  <Rich>{x}</Rich>
                </li>
              ))}
            </Tag>
          );
        }
        if ('table' in b) {
          const [head, ...rows] = b.table;
          return (
            // На телефоне строки становятся карточками. Роли названы явно: display у таблиц стирает их для скринридера.
            <table key={i} role="table">
              <thead role="rowgroup">
                <tr role="row">
                  {head.map(h => (
                    <th key={h} scope="col" role="columnheader">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {rows.map(r => (
                  <tr key={r[0]} role="row">
                    <th scope="row" role="rowheader">
                      <Rich>{r[0]}</Rich>
                    </th>
                    {r.slice(1).map((c, n) => (
                      <td key={n} role="cell" data-label={head[n + 1]}>
                        <span>
                          <Rich>{c}</Rich>
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if ('note' in b)
          return (
            <p key={i} className="note">
              <Rich>{b.note}</Rich>
            </p>
          );
        return (
          <Fragment key={i}>
            <Copy text={b.copy} />
          </Fragment>
        );
      })}
    </>
  );
}
