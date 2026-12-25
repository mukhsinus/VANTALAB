import { useEffect, useRef, type RefObject } from 'react';
import { scene, stage, type SceneName } from '@/gl/stage';
import { useOnScreen } from '@/lib/motion';

/** The one canvas of the site. It sits behind everything and outlives page changes. */
export function StageCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let dead = false;
    let undo: (() => void) | undefined;
    const start = () => {
      void stage.mount(canvas, !!document.querySelector('.poster')).then(u => {
        if (dead) u();
        else undo = u;
      });
    };
    // Pictures further down wait until the first screen has everything (see `.calm` in work.css), but not for ever.
    const calm = () => document.documentElement.classList.add('calm');
    window.addEventListener('scroll', calm, { once: true, passive: true });
    const patience = window.setTimeout(calm, 4000);
    // Text and buttons first, physics second.
    const idle = window.requestIdleCallback?.(start, { timeout: 900 });
    const timer = idle === undefined ? window.setTimeout(start, 250) : 0;
    return () => {
      dead = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      clearTimeout(timer);
      clearTimeout(patience);
      window.removeEventListener('scroll', calm);
      undo?.();
    };
  }, []);
  return (
    <div id="stage" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}

/** Makes a transparent section a window onto the black hole and points the camera while it is visible. */
export function useStageWindow(ref: RefObject<HTMLElement>, name: SceneName | null, ease = 2.2) {
  const id = useRef({});
  const on = useOnScreen(ref, '4%');
  useEffect(() => {
    if (!on) return;
    const key = id.current;
    const aim = () => name && stage.look(scene(name), ease);
    stage.open(key);
    if (name && stage.cold) {
      const v = scene(name);
      stage.look({ ...v, dist: v.dist * 1.28, el: v.el + 7, roll: v.roll + 10 });
    }
    aim();
    window.addEventListener('resize', aim);
    return () => {
      window.removeEventListener('resize', aim);
      stage.close(key);
    };
  }, [on, name, ease]);
  return on;
}
