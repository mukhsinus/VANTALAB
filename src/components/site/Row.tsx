import { useEffect, useState, type PointerEvent, type ReactNode } from 'react';
import { A } from '@/lib/nav';
import { ArrowRight } from './icons';

/** The dark layer opens from the point where the cursor came in, like a horizon. */
const enter = (e: PointerEvent<HTMLAnchorElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

interface Props {
  to: string;
  name: string;
  about: ReactNode;
  side: ReactNode;
  /** What the dark layer shows instead of the arrow. */
  scene?: ReactNode;
}

/** A row that turns dark under the cursor: services with prices, guides with dates. */
export function Row({ to, name, about, side, scene }: Props) {
  // The dark copy is only for the cursor: it is not in the page that search robots and assistants read.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const go = (rest?: string) => (
    <span className="svc-go" data-rest={rest}>
      <ArrowRight />
    </span>
  );
  // The same readers see no styles, so the spaces keep the words apart for them.
  const body = (
    <>
      <span className="svc-name">{name}</span> <span className="svc-about">{about}</span>{' '}
      <span className="svc-price">{side}</span>
    </>
  );
  return (
    <li>
      <A to={to} className="svc" data-rest-host="" onPointerEnter={enter} onPointerLeave={enter}>
        <span className="svc-in">
          {body}
          {go('')}
        </span>
        {live && (
          <span className="svc-in svc-dark night" aria-hidden="true">
            {body}
            {scene ? <span className="svc-scene">{scene}</span> : go()}
          </span>
        )}
      </A>
    </li>
  );
}
