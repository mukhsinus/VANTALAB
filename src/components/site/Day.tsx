import { useEffect, useRef, type ReactNode } from 'react';
import { reducedMotion } from '@/lib/motion';

interface Props {
  children: ReactNode;
  /** The section above is light as well: no dark edge to come from. */
  plain?: boolean;
}

/** The first screen has everything it needs (see StageCanvas), or the visitor is already on the way down. */
const calm = () =>
  new Promise<void>(done => {
    const look = () => (document.documentElement.classList.contains('calm') ? done() : void setTimeout(look, 150));
    look();
  });

/** The light half of a page: an elastic sheet with a small black hole that travels along with the reader. */
export function Day({ children, plain = false }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    let undo: (() => void) | undefined;
    let dead = false;
    // Nothing is loaded or drawn until the light half is near.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        void Promise.all([import('@/lib/drop'), calm()]).then(([{ Drop }]) => {
          if (dead) return;
          const box = document.createElement('div');
          box.className = 'fabric';
          box.setAttribute('aria-hidden', 'true');
          const canvas = document.createElement('canvas');
          box.append(canvas);
          const stop = () => {
            drop.dispose();
            box.remove();
            delete el.dataset.drop;
            undo = undefined;
          };
          let drop: InstanceType<typeof Drop>;
          try {
            drop = new Drop(el, canvas, plain, stop);
          } catch {
            // No WebGL: the page keeps its ordinary buttons and dots.
            return;
          }
          el.append(box);
          undo = stop;
        });
      },
      { rootMargin: '60% 0px' },
    );
    near.observe(el);
    return () => {
      dead = true;
      near.disconnect();
      undo?.();
    };
  }, [plain]);

  return (
    <div ref={root} className="dome day">
      {children}
    </div>
  );
}
