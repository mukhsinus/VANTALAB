import { lerp, smooth, span } from '@/lib/motion';
import { mixView, scene, type View } from './stage';

/** Scroll milestones of the pinned hero: the headline has fallen in, the text in the shadow has been read. */
export const FALL = 0.35;
export const HOLD = 0.54;

/** The flight of the camera while the hero is pinned, `p` from 0 to 1. */
export function cameraAt(p: number, start: View): View {
  if (p <= FALL) return mixView(start, scene('top'), smooth(span(p, 0.015, FALL)));
  const top = scene('top');
  // The camera never stops completely: it leans in while the text in the shadow is being read.
  const lean: View = { ...top, dist: top.dist * 0.93, roll: top.roll + 9 };
  if (p <= HOLD) return mixView(top, lean, span(p, FALL, HOLD));
  return plunge(lean, span(p, HOLD, 1));
}

/**
 * Free fall through the horizon. On the way the camera turns to look back at the sky, and there the
 * whole world outside, projects included, shrinks to one line of light. The works begin under it.
 */
function plunge(from: View, t: number): View {
  const end = scene('inside');
  const turn = smooth(span(t, 0, 0.45));
  // A phone sees less to the sides, so it has to look up earlier, or the light would leave the screen.
  const early = window.innerWidth < window.innerHeight ? 0.33 : 0.4;
  return {
    ...mixView(from, end, t * (0.72 + 0.28 * t)),
    el: lerp(from.el, end.el, turn),
    fov: lerp(from.fov, end.fov, turn),
    roll: lerp(from.roll, end.roll, smooth(span(t, 0.4, 1))),
    fall: smooth(span(t, 0, 0.3)),
    look: end.look * smooth(span(t, early, 0.96)),
  };
}
