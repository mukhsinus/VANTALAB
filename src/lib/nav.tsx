import { forwardRef, useCallback, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { loadDict, localize, splitPath, useLang, type Lang } from '@/i18n';
import { preloadRoute } from '@/routes';
import { prepareFlight, type Card } from './flight';
import { prepareIris } from './iris';
import { reducedMotion, scrollToTarget } from './motion';

type WithTransition = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };

/** Loads what the next page needs, then lets the current one fall into the hole. */
export function useGo() {
  const navigate = useNavigate();
  return useCallback(
    async (to: string, opts: { keepScroll?: boolean; card?: Promise<Card> } = {}) => {
      const [path, hash] = to.split('#');
      const here = window.location.pathname.replace(/\/+$/, '') || '/';
      if (hash && (path === '' || path === here)) {
        const el = document.getElementById(hash);
        if (el) {
          history.replaceState(history.state, '', `#${hash}`);
          scrollToTarget(el);
          return;
        }
      }
      const [card] = await Promise.all([
        opts.card?.catch(() => null),
        Promise.all([preloadRoute(path), loadDict(splitPath(path).lang)]).catch(() => undefined),
      ]);
      const move = () => flushSync(() => navigate(to, { state: { keepScroll: opts.keepScroll } }));
      const doc = document as WithTransition;
      if (!doc.startViewTransition || reducedMotion() || opts.keepScroll) return move();
      const flight = prepareFlight(path, card);
      const iris = prepareIris(!!flight);
      const change = doc.startViewTransition(() => {
        move();
        flight?.land();
        iris.land();
      });
      change.ready.then(() => flight?.fly()).catch(() => undefined);
      change.finished
        .catch(() => undefined)
        .then(() => {
          flight?.end();
          iris.end();
        });
    },
    [navigate],
  );
}

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Path without a language prefix: it is added here. */
  to: string;
  lang?: Lang;
  keepScroll?: boolean;
}

/** An ordinary crawlable link: opens in a new tab, copies, works without JavaScript. */
export const A = forwardRef<HTMLAnchorElement, Props>(function A(
  { to, lang, keepScroll, onClick, onPointerEnter, onTouchStart, ...rest },
  ref,
) {
  const ctx = useLang();
  const go = useGo();
  const href = localize(lang ?? ctx.lang, to);
  const warm = () => void preloadRoute(href).catch(() => undefined);
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    void go(href, { keepScroll });
  };
  return (
    <a
      ref={ref}
      href={href}
      onClick={click}
      onPointerEnter={e => {
        onPointerEnter?.(e);
        warm();
      }}
      onTouchStart={e => {
        onTouchStart?.(e);
        warm();
      }}
      {...rest}
    />
  );
});
