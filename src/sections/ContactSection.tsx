import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLang } from '@/i18n';
import { SITE, phoneLink, telegramLink, whatsappLink } from '@/data/site';
import { stage } from '@/gl/stage';
import { composeBrief, isEmpty, useBrief } from '@/lib/brief';
import { normalizeContact } from '@/lib/contact';
import { leadText, sendLead, type Lead } from '@/lib/lead';
import { scrollToTarget, useMedia } from '@/lib/motion';
import { useSeat } from '@/lib/seat';
import { track } from '@/lib/track';
import { SeatTag } from '@/components/site/SeatTag';
import { useStageWindow } from '@/components/site/StageCanvas';
import { Check, Telegram } from '@/components/site/icons';
import { Pull, Rise } from '@/components/site/text';

function LeadForm({ onSent }: { onSent: () => void }) {
  const { t, lang } = useLang();
  const c = t.contact;
  const brief = useBrief();
  const [state, setState] = useState<'idle' | 'need' | 'sending' | 'ok' | 'fail'>('idle');
  const [who, setWho] = useState('');
  const [backup, setBackup] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const fail = useRef<HTMLDivElement>(null);
  const hasBrief = !isEmpty(brief);

  useEffect(() => {
    if (state === 'fail') fail.current?.scrollIntoView({ block: 'nearest' });
  }, [state]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (k: string) => String(data.get(k) ?? '').trim();
    const contact = normalizeContact(value('contact'));
    if (!contact) {
      setState('need');
      field.current?.focus();
      return;
    }
    const lead: Lead = {
      contact,
      name: value('name'),
      message: value('message'),
      who,
      brief: hasBrief ? composeBrief(t, brief).join('\n') : undefined,
      trap: value('company'),
      lang,
    };
    setState('sending');
    const ok = await sendLead(lead);
    track(ok ? 'lead_sent' : 'lead_failed', { from: 'contact' });
    setBackup(telegramLink(leadText(lead)));
    setState(ok ? 'ok' : 'fail');
    if (ok) onSent();
  };

  if (state === 'ok')
    return (
      <div className="form form-done day" role="status">
        <Check />
        <h3 className="t-2">{c.okTitle}</h3>
        <p>{c.okText}</p>
        <a className="btn" href={backup} target="_blank" rel="noopener" onClick={() => track('telegram', { from: 'done' })}>
          <Telegram />
          {t.cta.telegram}
        </a>
      </div>
    );

  return (
    <form className="form day" onSubmit={submit} noValidate>
      <fieldset>
        <legend>{c.whoLabel}</legend>
        <div className="chips">
          {c.who.map(w => (
            <label key={w} className="chip">
              <input type="radio" name="who" className="sr" checked={who === w} onChange={() => setWho(w)} />
              <span>{w}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field field-main">
        <span>{c.contact}</span>
        <input
          ref={field}
          name="contact"
          autoComplete="tel"
          placeholder={c.contactHint}
          aria-invalid={state === 'need'}
          aria-describedby="contact-need"
          onChange={() => state !== 'idle' && setState('idle')}
          required
        />
      </label>
      <p id="contact-need" className="field-need" role="alert">
        {state === 'need' ? c.need : ''}
      </p>
      <div className="field-row">
        <label className="field">
          <span>{c.name}</span>
          <input name="name" autoComplete="name" maxLength={100} placeholder={c.optional} />
        </label>
        <label className="field">
          <span>{c.message}</span>
          <input name="message" autoComplete="off" maxLength={1000} placeholder={c.optional} />
        </label>
      </div>
      <label className="trap" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {hasBrief && <p className="t-small">{c.brief}</p>}
      <button type="submit" className="btn form-send" disabled={state === 'sending'}>
        {state === 'sending' ? c.sending : c.send}
        {state === 'sending' && <i className="spin" />}
      </button>
      {state === 'fail' && (
        <div ref={fail} className="form-fail" role="alert">
          <strong>{c.failTitle}</strong>
          <p>{c.failText}</p>
          <a className="btn" href={backup} target="_blank" rel="noopener" onClick={() => track('telegram', { from: 'fail' })}>
            <Telegram />
            {t.estimate.send}
          </a>
        </div>
      )}
    </form>
  );
}

export function ContactSection({ page = false }: { page?: boolean }) {
  const { t } = useLang();
  const c = t.contact;
  const root = useRef<HTMLElement>(null);
  const on = useStageWindow(root, page ? 'contact' : 'edge');
  const tall = useMedia('(max-width: 999px), (max-aspect-ratio: 1/1)');
  const [sent, setSent] = useState(false);
  const free = useSeat(on, { taken: sent });

  // Here the disc turns until the visitor's own tile is in front.
  useEffect(() => {
    if (!on) return;
    stage.hold(tall ? 90 : 128);
    return () => stage.hold(null);
  }, [on, tall]);

  useEffect(() => {
    if (!sent) return;
    stage.push(-0.5);
    const card = tall && root.current?.querySelector<HTMLElement>('.form-done');
    // The form gave way to a short answer: on a phone there is now room for the disc above it.
    if (card) scrollToTarget(card, { offset: card.offsetHeight + 20 - window.innerHeight });
    const id = window.setTimeout(() => stage.flash(), card ? 650 : 0);
    return () => clearTimeout(id);
    // Only the moment of sending matters, not a later turn of the phone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sent]);
  return (
    <section ref={root} id="contact" className="contact night" data-page={page} data-own-cta="">
      {/* On a phone the tile is large enough to speak for itself, and there is no room beside it. */}
      <SeatTag on={on && !tall} free={free} sent={sent} from={95} to={160} place="contact" />
      <div className="wrap contact-grid">
        <div className="contact-text">
          <Pull as={page ? 'h1' : 'h2'} className="t-1">
            {c.title}
          </Pull>
          <Rise as="p" className="t-lead" delay={120}>
            {c.lead}
          </Rise>
          <Rise className="direct" delay={200}>
            <p>{c.direct}</p>
            <a href={telegramLink(t.cta.greeting)} target="_blank" rel="noopener" onClick={() => track('telegram', { from: 'contact' })}>
              <span>Telegram</span> @{SITE.telegram}
            </a>
            <a href={whatsappLink(t.cta.greeting)} target="_blank" rel="noopener" onClick={() => track('whatsapp', { from: 'contact' })}>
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
        <LeadForm onSent={() => setSent(true)} />
      </div>
    </section>
  );
}
