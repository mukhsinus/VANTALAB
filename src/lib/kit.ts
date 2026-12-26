import { useEffect, useState, type RefObject } from 'react';
import { useOnScreen } from './motion';

export type Kit = typeof import('@/mini');

/** The live sketch of a site comes as a separate file, shortly before the visitor scrolls to it. */
export function useKit(ref: RefObject<Element>, margin = '1000px 0px'): Kit | null {
  const near = useOnScreen(ref, margin);
  const [kit, set] = useState<Kit | null>(null);
  useEffect(() => {
    if (!near || kit) return;
    let on = true;
    import('@/mini').then(k => on && set(k)).catch(() => undefined);
    return () => {
      on = false;
    };
  }, [near, kit]);
  return kit;
}
