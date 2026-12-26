import { stage } from '@/gl/stage';

interface Spot {
  x: number;
  y: number;
  r: number;
}

/** Where the small black hole of the light half is on the screen now. It answers for itself while it lives. */
export const hole: { spot: () => Spot | null } = { spot: () => null };

/**
 * Prepares the centre of a page change. From the light half the small hole opens and takes the whole screen;
 * from a dark page everything falls into the big one.
 */
export function prepareIris(plain: boolean) {
  const root = document.documentElement;
  const [w, h] = [window.innerWidth, window.innerHeight];
  const spot = plain ? null : hole.spot();
  const seen = spot && spot.x > -spot.r && spot.x < w + spot.r && spot.y > -spot.r && spot.y < h + spot.r;
  const c = seen ? spot : stage.hole();
  const set = (k: string, v: number) => root.style.setProperty(k, `${Math.round(v)}px`);
  set('--hx', c.x);
  set('--hy', c.y);
  // The picture of the old page is laid from its top, wherever it was scrolled to.
  set('--sy', -window.scrollY);
  if (seen) {
    set('--r0', spot.r);
    set('--r1', Math.hypot(Math.max(c.x, w - c.x), Math.max(c.y, h - c.y)));
    root.dataset.iris = '';
  }
  return {
    land: () => set('--ny', window.scrollY),
    end() {
      delete root.dataset.iris;
      for (const k of ['--hx', '--hy', '--sy', '--ny', '--r0', '--r1']) root.style.removeProperty(k);
    },
  };
}
