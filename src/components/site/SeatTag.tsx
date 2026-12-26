import { useEffect, useRef } from 'react';
import { useLang } from '@/i18n';
import { stage } from '@/gl/stage';
import { useBrief } from '@/lib/brief';
import { A } from '@/lib/nav';
import { track } from '@/lib/track';

interface Props {
  /** The section is on screen and the tile may be followed. */
  on: boolean;
  free: boolean;
  sent?: boolean;
  /** Angles between which the name is shown. Outside them the tile would drag it over the text. */
  from: number;
  to: number;
  /** Below the tile instead of beside it: for narrow screens. */
  under?: boolean;
  place: string;
}

/** The name of the visitor's tile. It flies together with the tile: the shader knows where that is seen. */
export function SeatTag({ on, free, sent, from, to, under = false, place }: Props) {
  const { t } = useLang();
  const brief = useBrief();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    const follow = () => {
      const p = under ? stage.spot(0.5, 0.97) : stage.spot(0.97, 0.9);
      const box = el.offsetParent ?? document.body;
      // The page scrolls, the disc does not: the name goes out before the heading of the contacts reaches it.
      const words = box.querySelector('.contact-text')?.getBoundingClientRect().top ?? Infinity;
      const seen = !!p && p.at > from && p.at < to && p.y < words - 40;
      el.dataset.on = String(seen);
      if (!p || !seen) return;
      const host = box.getBoundingClientRect();
      const x = p.x - host.left;
      el.style.transform = `translate(${x.toFixed(1)}px,${(p.y - host.top).toFixed(1)}px)`;
      if (!under) return;
      // The words may not leave the screen, only the point follows the tile to the very edge.
      const half = (el.firstElementChild as HTMLElement).offsetWidth / 2 + 14;
      el.style.setProperty('--shift', `${(Math.min(host.width - half, Math.max(half, x)) - x).toFixed(1)}px`);
    };
    const stop = stage.watch(follow);
    return () => {
      stop();
      el.dataset.on = 'false';
    };
  }, [on, from, to, under]);

  const s = t.seat;
  // The part of the line before the first comma is how people name their business.
  const name = brief.line.split(',')[0].trim().slice(0, 32);
  const [head, note] = sent ? [s.sent, s.sentNote] : free ? [s.free, s.freeNote] : [name || s.yours, s.taken];
  return (
    <div ref={ref} className="seat" data-on="false" data-under={under}>
      <A to="/#estimate" tabIndex={-1} aria-hidden="true" onClick={() => track('seat_open', { from: place })}>
        <strong>{head}</strong> <span>{note}</span>
      </A>
    </div>
  );
}
