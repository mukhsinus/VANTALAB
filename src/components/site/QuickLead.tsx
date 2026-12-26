import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { useLang } from '@/i18n';
import { inert } from '@/lib/motion';
import { track } from '@/lib/track';
import { LeadField } from './LeadField';

interface Props {
  place: 'header' | 'bar';
  /** Tells the bar around it to stay where it is while somebody types. */
  onOpen?: (open: boolean) => void;
}

/** The button turns into the field right where it is: press, type the number, done. No other page, no window. */
export function QuickLead({ place, onOpen }: Props) {
  const { t } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [round, setRound] = useState(0);

  const show = (on: boolean) => {
    if (on) {
      root.current?.style.setProperty('--w0', `${button.current!.offsetWidth}px`);
      // The width can only be animated from a number, and the page has to notice that number first.
      void root.current?.offsetWidth;
      track('lead_open', { from: place });
    }
    flushSync(() => setOpen(on));
    onOpen?.(on);
    // The phone opens its keyboard only when the focus comes from the tap itself.
    (on ? field.current : button.current)?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open || sent) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && show(false);
    // An empty field closes by itself, a started number waits.
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node) && !field.current?.value) {
        setOpen(false);
        onOpen?.(false);
      }
    };
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', away);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', away);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sent]);

  // Thanks stay long enough to be read, then the button is back, ready for another number.
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => {
      setOpen(false);
      onOpen?.(false);
      setTimeout(() => {
        setSent(false);
        setRound(n => n + 1);
      }, 600);
    }, 6000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sent]);

  return (
    <div ref={root} className="quick" data-open={open} style={{ '--w0': 'auto' } as CSSProperties}>
      <button ref={button} type="button" className="quick-open" aria-expanded={open} onClick={() => show(true)} {...inert(open)}>
        {t.cta.lead}
      </button>
      <div className="quick-form" {...inert(!open)}>
        <LeadField key={round} from={place} label={t.contact.phone} quiet field={field} onSent={() => setSent(true)} />
      </div>
    </div>
  );
}
