import { useRef, type PointerEvent as ReactPointer } from 'react';
import { useLang } from '@/i18n';
import { CASES, DISC_ORDER, type Case, type CaseId } from '@/data/cases';
import { OWN, stage } from '@/gl/stage';
import { useGo } from '@/lib/nav';
import { track } from '@/lib/track';

const caseOnDisc = (layer: number): Case => CASES.find(c => c.id === DISC_ORDER[layer])!;

/** Where these projects sit in the texture of the disc: the stage lights them by these numbers. */
export const layersOf = (ids: CaseId[]) => ids.map(id => DISC_ORDER.indexOf(id));

/**
 * The part of the screen where the disc can be touched: point at a tile to read its name, drag to turn the disc,
 * press to fly into the project. `only` leaves the other projects out of play.
 */
export function Disc({ from, only }: { from: string; only?: CaseId[] }) {
  const { t, to } = useLang();
  const go = useGo();
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, moved: 0, x: 0, raf: 0 });

  const at = (x: number, y: number) => {
    const hit = stage.pick(x, y);
    return hit && only && hit.layer !== OWN && !only.includes(DISC_ORDER[hit.layer]) ? null : hit;
  };
  const showTip = (x: number, y: number) => {
    const el = tip.current;
    if (!el || !box.current) return;
    const hit = at(x, y);
    stage.highlight(hit);
    box.current.style.cursor = hit ? 'pointer' : 'grab';
    el.dataset.on = String(!!hit);
    if (hit) {
      el.textContent = hit.layer === OWN ? t.seat.yours : caseOnDisc(hit.layer).name;
      const r = box.current.getBoundingClientRect();
      const left = Math.min(r.width - el.offsetWidth - 16, x - r.left + 18);
      el.style.transform = `translate(${left}px,${y - r.top + 22}px)`;
    }
  };
  const move = (e: ReactPointer) => {
    const d = drag.current;
    if (d.down) {
      const dx = e.clientX - d.x;
      d.x = e.clientX;
      d.moved += Math.abs(dx);
      stage.push(dx * 0.0042);
    }
    if (e.pointerType !== 'mouse' || d.raf) return;
    const { clientX, clientY } = e;
    d.raf = requestAnimationFrame(() => {
      d.raf = 0;
      showTip(clientX, clientY);
    });
  };
  const leave = () => {
    drag.current.down = false;
    stage.highlight(null);
    if (tip.current) tip.current.dataset.on = 'false';
  };
  const up = (e: ReactPointer) => {
    const d = drag.current;
    if (d.down && d.moved < 8) {
      const hit = at(e.clientX, e.clientY);
      if (hit?.layer === OWN) {
        track('seat_open', { from });
        void go(to('/#estimate'));
      } else if (hit) {
        const c = caseOnDisc(hit.layer);
        track('case_open', { id: c.id, from });
        void go(to(`/portfolio/${c.id}`), { card: stage.card(hit) });
      }
    }
    d.down = false;
  };

  return (
    <>
      <div
        ref={box}
        className="disc"
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerCancel={leave}
        onPointerDown={e => {
          drag.current = { ...drag.current, down: true, moved: 0, x: e.clientX };
        }}
        onPointerUp={up}
      />
      <div ref={tip} className="disc-tip" data-on="false" aria-hidden="true" />
    </>
  );
}
