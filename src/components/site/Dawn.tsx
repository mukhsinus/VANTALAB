import { useCallback, useRef } from 'react';
import { smooth, span, useProgress } from '@/lib/motion';

/** The light half of the page comes up like the sun over the edge of a planet. Stands right before `.dome`. */
export function Dawn() {
  const ref = useRef<HTMLDivElement>(null);
  const draw = useCallback((p: number) => {
    const s = ref.current?.style;
    if (!s) return;
    s.setProperty('--rim', smooth(span(p, 0, 0.14)).toFixed(3));
    s.setProperty('--sun', (smooth(span(p, 0.03, 0.4)) * (1 - smooth(span(p, 0.5, 0.95)))).toFixed(3));
    s.setProperty('--wide', (0.35 + 0.85 * smooth(span(p, 0.03, 0.6))).toFixed(3));
  }, []);
  useProgress(ref, draw, 'pass');
  return (
    <div ref={ref} className="dawn" aria-hidden="true">
      <i />
      <b />
    </div>
  );
}
