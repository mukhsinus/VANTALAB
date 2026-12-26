import { useEffect, useId, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from 'react';
import { useLang } from '@/i18n';
import { telegramLink } from '@/data/site';
import { composeBrief, useBrief } from '@/lib/brief';
import { isLocal, normalizeContact, showContact } from '@/lib/contact';
import { swallow } from '@/lib/fall';
import { leadText, sendLead, type Lead } from '@/lib/lead';
import { buzz, reducedMotion } from '@/lib/motion';
import { track } from '@/lib/track';
import { ArrowRight, Check, Telegram } from './icons';

interface Props {
  /** Where on the site it stands, for the analytics. */
  from: string;
  label: string;
  /** The label is only for screen readers: there is no room for it. */
  quiet?: boolean;
  /** What the page itself knows about the wish, like the project the visitor wants something similar to. */
  about?: string;
  onSent?: (contact: string) => void;
  field?: Ref<HTMLInputElement>;
}

/**
 * The whole request is one field. A number is enough: what the visitor has put together in the estimator
 * and the page they came from go along by themselves.
 */
export function LeadField({ from, label, quiet, about, onSent, field }: Props) {
  const { t, lang } = useLang();
  const c = t.contact;
  const id = useId();
  const brief = useBrief();
  const [value, setValue] = useState('');
  const [state, setState] = useState<'idle' | 'need' | 'sending' | 'ok' | 'fail'>('idle');
  const [backup, setBackup] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  useImperativeHandle(field, () => input.current!);

  const ready = !!normalizeContact(value);
  const type = (el: HTMLInputElement) => {
    // Digits fall into groups by themselves, but never under a cursor in the middle of the number.
    setValue(el.selectionStart === el.value.length ? showContact(el.value) : el.value);
    if (state !== 'idle') setState('idle');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'sending' || state === 'ok') return;
    const contact = normalizeContact(value);
    if (!contact) {
      setState('need');
      input.current?.focus();
      return;
    }
    const lines = composeBrief(t, brief);
    // After the greeting, and only if the estimate does not say the same already.
    if (about && !lines.includes(about)) lines.splice(lines.length ? 1 : 0, 0, about);
    const lead: Lead = {
      contact,
      brief: lines.join('\n') || undefined,
      trap: trap.current?.value,
      lang,
    };
    setBackup(telegramLink(leadText(lead)));
    const fall = reducedMotion() ? null : swallow(input.current!, go.current!);
    setState('sending');
    const [ok] = await Promise.all([sendLead(lead), fall]);
    track(ok ? 'lead_sent' : 'lead_failed', { from, kind: brief.kind });
    setState(ok ? 'ok' : 'fail');
    if (!ok) return;
    buzz([14, 50, 22]);
    input.current?.blur();
    onSent?.(contact);
  };

  return (
    <form className="lead" data-state={state} onSubmit={submit} noValidate>
      <label htmlFor={id} className={quiet ? 'sr' : 'lead-label'}>
        {label}
      </label>
      <div className="lead-line">
        <span className="lead-code" data-on={isLocal(value)} aria-hidden="true">
          +998
        </span>
        <input
          ref={input}
          id={id}
          name="tel"
          type="tel"
          autoComplete="tel"
          enterKeyHint="send"
          maxLength={64}
          placeholder={c.phoneHint}
          value={value}
          readOnly={state === 'sending' || state === 'ok'}
          aria-invalid={state === 'need'}
          aria-describedby={`${id}n`}
          onChange={e => type(e.currentTarget)}
          onBlur={() => setValue(showContact)}
        />
        <button ref={go} type="submit" className="lead-go" data-ready={ready} aria-label={c.send}>
          {state === 'sending' ? <i className="spin" /> : <ArrowRight />}
        </button>
        <p className="lead-ok" role="status">
          {state === 'ok' && (
            <>
              <Check />
              {c.ok}
            </>
          )}
        </p>
      </div>
      <p id={`${id}n`} className="lead-need" role="alert">
        {state === 'need' ? c.need : ''}
      </p>
      <label className="trap" aria-hidden="true">
        Company
        <input ref={trap} name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {state === 'fail' && (
        <div className="lead-fail" role="alert">
          <strong>{c.failTitle}</strong>
          <span>{c.failText}</span>
          <a href={backup} target="_blank" rel="noopener" className="btn" onClick={() => track('telegram', { from: 'fail' })}>
            <Telegram />
            {t.estimate.send}
          </a>
        </div>
      )}
    </form>
  );
}

interface MoreProps {
  contact: string;
  /** What is asked: whom the business is missing, or when the site is needed. */
  ask: 'who' | 'when';
}

/** The second step is optional and comes after the request has already arrived. */
export function LeadMore({ contact, ask }: MoreProps) {
  const { t, lang } = useLang();
  const m = t.contact.more;
  const [pick, setPick] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle');
  const root = useRef<HTMLDivElement>(null);
  const items = ask === 'who' ? m.whoItems : Object.values(t.estimate.whenItems);
  const lead: Lead = { contact, [ask]: pick, message: message.trim(), lang, more: true };

  // It opens under the field and must not stay below the edge of the screen.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const r = root.current?.getBoundingClientRect();
      if (r && r.bottom > window.innerHeight)
        root.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'smooth' });
    }, 900);
    return () => clearTimeout(id);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'sending' || (!pick && !message.trim())) return;
    setState('sending');
    const ok = await sendLead(lead);
    track('lead_more', { ok });
    setState(ok ? 'ok' : 'fail');
  };

  return (
    <div ref={root} className="more">
      {state === 'ok' ? (
        <p className="more-ok" role="status">
          <Check />
          {m.ok}
        </p>
      ) : (
        <form onSubmit={submit}>
          <fieldset>
            <legend>{m[ask]}</legend>
            <div className="chips">
              {items.map(x => (
                <label key={x} className="chip">
                  <input type="radio" name="more" className="sr" checked={pick === x} onChange={() => setPick(x)} />
                  <span>{x}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="more-line">
            <input
              name="message"
              autoComplete="off"
              maxLength={1000}
              aria-label={m.message}
              placeholder={m.message}
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
            <button type="submit" className="btn" disabled={state === 'sending' || (!pick && !message.trim())}>
              {m.send}
            </button>
          </div>
          {state === 'fail' && (
            <p className="lead-need" role="alert">
              {t.contact.failTitle}.{' '}
              <a href={telegramLink(leadText(lead))} target="_blank" rel="noopener" className="link">
                {t.cta.telegram}
              </a>
            </p>
          )}
        </form>
      )}
    </div>
  );
}
