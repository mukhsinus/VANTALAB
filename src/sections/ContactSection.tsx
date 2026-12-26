import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/i18n';
import { SITE, phoneLink, telegramLink, whatsappLink } from '@/data/site';
import { stage } from '@/gl/stage';
import { isEmpty, useBrief } from '@/lib/brief';
import { scrollToTarget, useMedia } from '@/lib/motion';
import { useSeat } from '@/lib/seat';
import { track } from '@/lib/track';
import { LeadField, LeadMore } from '@/components/site/LeadField';
import { SeatTag } from '@/components/site/SeatTag';
import { useStageWindow } from '@/components/site/StageCanvas';
import { Pull, Rise } from '@/components/site/text';

export function ContactSection({ page = false }: { page?: boolean }) {
  const { t } = useLang();
  const c = t.contact;
  const root = useRef<HTMLElement>(null);
  const on = useStageWindow(root, page ? 'contact' : 'edge');
  const tall = useMedia('(max-width: 999px), (max-aspect-ratio: 1/1)');
  const brief = useBrief();
  const [sent, setSent] = useState('');
  const free = useSeat(on, { taken: !!sent });

  // Here the disc turns until the visitor's own tile is in front.
  useEffect(() => {
    if (!on) return;
    stage.hold(tall ? 90 : 128);
    return () => stage.hold(null);
  }, [on, tall]);

  useEffect(() => {
    if (!sent) return;
    stage.push(-0.5);
    // On a phone the keyboard has just closed: show the disc again, with the answer right under it.
    const line = tall && root.current?.querySelector<HTMLElement>('.lead-line');
    if (line) scrollToTarget(line, { offset: -window.innerHeight * 0.52 });
    const id = window.setTimeout(() => stage.flash(), line ? 650 : 0);
    return () => clearTimeout(id);
    // Only the moment of sending matters, not a later turn of the phone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sent]);
  return (
    <section ref={root} id="contact" className="contact night" data-page={page} data-own-cta="">
      {/* On a phone the tile is large enough to speak for itself, and there is no room beside it. */}
      <SeatTag on={on && !tall} free={free} sent={!!sent} from={95} to={160} place="contact" />
      <div className="wrap contact-grid">
        <div className="contact-text">
          <Pull as={page ? 'h1' : 'h2'} className="t-1">
            {c.title}
          </Pull>
          <Rise as="p" className="t-lead" delay={120}>
            {c.lead}
          </Rise>
        </div>
        <div className="contact-form">
          <Rise delay={160}>
            <LeadField from="contact" label={c.phone} onSent={setSent} />
            {!sent && <p className="lead-note">{isEmpty(brief) ? c.note : c.brief}</p>}
          </Rise>
          {sent && <LeadMore contact={sent} ask="who" />}
          <Rise className="direct" delay={200}>
            <p>{c.direct}</p>
            <a
              href={telegramLink(t.cta.greeting)}
              target="_blank"
              rel="noopener"
              onClick={() => track('telegram', { from: 'contact' })}
            >
              <span>Telegram</span> @{SITE.telegram}
            </a>
            <a
              href={whatsappLink(t.cta.greeting)}
              target="_blank"
              rel="noopener"
              onClick={() => track('whatsapp', { from: 'contact' })}
            >
              <span>WhatsApp</span> {SITE.phone}
            </a>
            <a href={phoneLink} onClick={() => track('phone', { from: 'contact' })}>
              <span>{c.call}</span> {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}`} onClick={() => track('email', { from: 'contact' })}>
              <span>Email</span> {SITE.email}
            </a>
          </Rise>
        </div>
      </div>
    </section>
  );
}
