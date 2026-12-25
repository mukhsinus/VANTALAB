import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLang } from '@/i18n';
import { money, priceFrom } from '@/i18n/format';
import { betterFit, FEATURES, HAVE, service, SERVICES, WHEN, type HaveId } from '@/data/pricing';
import { telegramLink } from '@/data/site';
import { composeBrief, isEmpty, setBrief, termText, toggle, useBrief } from '@/lib/brief';
import { normalizeContact } from '@/lib/contact';
import { leadText, sendLead } from '@/lib/lead';
import { reducedMotion } from '@/lib/motion';
import { track } from '@/lib/track';
import { Mark } from '@/components/site/Logo';
import { Check, Telegram } from '@/components/site/icons';
import { Pull, Rise } from '@/components/site/text';

interface ChipProps {
  type: 'radio' | 'checkbox';
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}
function Chip({ type, name, checked, onChange, children }: ChipProps) {
  return (
    <label className="chip">
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr" />
      <span>{children}</span>
    </label>
  );
}

/** Цифры цены катятся к новому значению. */
function Rolling({ value }: { value: number }) {
  const [shown, set] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const a = from.current;
    from.current = value;
    if (a === value || reducedMotion()) return set(value);
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 650);
      set(Math.round((a + (value - a) * (1 - (1 - k) ** 4)) / 10) * 10);
      if (k < 1) raf = requestAnimationFrame(step);
      else set(value);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{money(shown)}</>;
}

export function Estimate() {
  const { t, lang } = useLang();
  const e = t.estimate;
  const b = useBrief();
  const lines = composeBrief(t, b);
  const text = lines.join('\n');
  const kind = b.kind && b.kind !== 'help' ? service(b.kind) : null;
  const upgrade = betterFit(b.kind, b.features);
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'need' | 'sending' | 'ok' | 'fail'>('idle');
  const started = useRef(false);

  const change = (patch: Parameters<typeof setBrief>[0]) => {
    if (!started.current) {
      started.current = true;
      track('estimate_start');
    }
    if (state === 'ok') setState('idle');
    setBrief(patch);
  };
  const pickHave = (h: HaveId) =>
    change({ have: h === 'none' ? (b.have.includes('none') ? [] : ['none']) : toggle(b.have, h).filter(x => x !== 'none') });

  const lead = { contact, brief: text, lang };
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const good = normalizeContact(contact);
    if (!good) return setState('need');
    setState('sending');
    const ok = await sendLead({ ...lead, contact: good });
    track(ok ? 'lead_sent' : 'lead_failed', { from: 'estimate', kind: b.kind });
    setState(ok ? 'ok' : 'fail');
  };

  return (
    <section className="wrap est" id="estimate" data-own-cta="">
      <div className="sec-head">
        <Pull>{e.title}</Pull>
        <Rise as="p" className="t-lead" delay={120}>
          {e.lead}
        </Rise>
      </div>

      <div className="est-grid">
        <div className="est-pick">
          <fieldset>
            <legend className="t-3">{e.what}</legend>
            <div className="kinds">
              {SERVICES.map(s => (
                <label key={s.id} className="kind">
                  <input
                    type="radio"
                    name="kind"
                    className="sr"
                    checked={b.kind === s.id}
                    onChange={() => change({ kind: s.id })}
                  />
                  <span>
                    <strong>{t.services.items[s.id].name}</strong>
                    <small>{priceFrom(t, s.usd)}</small>
                  </span>
                </label>
              ))}
              <label className="kind">
                <input
                  type="radio"
                  name="kind"
                  className="sr"
                  checked={b.kind === 'help'}
                  onChange={() => change({ kind: 'help' })}
                />
                <span>
                  <strong>{e.help}</strong>
                </span>
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend className="t-3">{e.features}</legend>
            <div className="chips">
              {FEATURES.map(f => (
                <Chip
                  key={f}
                  type="checkbox"
                  name="features"
                  checked={b.features.includes(f)}
                  onChange={() => change({ features: toggle(b.features, f) })}
                >
                  {e.featureItems[f]}
                </Chip>
              ))}
            </div>
            {upgrade && (
              <p className="est-tip" role="status">
                {e.upgrade.replace('{x}', t.services.items[upgrade].name)}
                <button type="button" className="link" onClick={() => change({ kind: upgrade })}>
                  {e.upgradeDo.replace('{x}', priceFrom(t, service(upgrade).usd))}
                </button>
              </p>
            )}
          </fieldset>
          <fieldset>
            <legend className="t-3">{e.have}</legend>
            <div className="chips">
              {HAVE.map(h => (
                <Chip key={h} type="checkbox" name="have" checked={b.have.includes(h)} onChange={() => pickHave(h)}>
                  {e.haveItems[h]}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="t-3">{e.when}</legend>
            <div className="chips">
              {WHEN.map(w => (
                <Chip key={w} type="radio" name="when" checked={b.when === w} onChange={() => change({ when: w })}>
                  {e.whenItems[w]}
                </Chip>
              ))}
            </div>
          </fieldset>
          {kind && (
            <div className="est-bar night">
              <span>
                <strong>{priceFrom(t, kind.usd)}</strong>
                <small>{termText(t, kind.id)}</small>
              </span>
              <a
                className="btn"
                href={telegramLink(text)}
                target="_blank"
                rel="noopener"
                aria-label={e.send}
                onClick={() => track('estimate_send', { kind: b.kind, from: 'bar' })}
              >
                <Telegram />
                {e.sendShort}
              </a>
            </div>
          )}
        </div>

        <aside className="est-panel night">
          <header>
            <span className="est-face">
              <Mark />
            </span>
            <span>
              <strong>VANTA LAB</strong>
              <small>{e.status}</small>
            </span>
          </header>

          <div className="est-chat" aria-live="polite">
            {lines.length ? (
              <div className="bubble">
                {lines.map(l => (
                  <span key={l}>{l}</span>
                ))}
              </div>
            ) : (
              <p className="est-empty">{e.empty}</p>
            )}
          </div>

          <div className="est-sum">
            <dl>
              <div>
                <dt>{e.total}</dt>
                <dd className="t-num">
                  {kind ? (
                    <>
                      {t.services.from !== 'dan' && <i>{t.services.from} </i>}
                      <Rolling value={kind.usd} />
                      {t.services.from === 'dan' && <i> {t.services.from}</i>}
                    </>
                  ) : (
                    <span className="est-dash">$···</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>{e.term}</dt>
                <dd>{kind ? termText(t, kind.id) : '···'}</dd>
              </div>
            </dl>
            <a
              className="btn est-send"
              href={telegramLink(text || t.cta.greeting)}
              target="_blank"
              rel="noopener"
              onClick={() => track('estimate_send', { kind: b.kind, features: b.features.length })}
            >
              <Telegram />
              {e.send}
            </a>

            {state === 'ok' ? (
              <p className="est-ok" role="status">
                <Check />
                <span>
                  <strong>{t.contact.okTitle}</strong>
                  {t.contact.okText}
                </span>
              </p>
            ) : (
              <form onSubmit={submit} noValidate>
                <label htmlFor="est-contact">{e.or}</label>
                <div className="est-line">
                  <input
                    id="est-contact"
                    name="contact"
                    autoComplete="tel"
                    placeholder={t.contact.contactHint}
                    value={contact}
                    aria-invalid={state === 'need'}
                    aria-describedby={state === 'need' ? 'est-need' : undefined}
                    onChange={ev => {
                      setContact(ev.target.value);
                      if (state !== 'idle') setState('idle');
                    }}
                  />
                  <button type="submit" disabled={state === 'sending'} aria-label={t.contact.send}>
                    {state === 'sending' ? <i className="spin" /> : <Check />}
                  </button>
                </div>
                {state === 'need' && (
                  <p id="est-need" className="est-need" role="alert">
                    {t.contact.need}
                  </p>
                )}
                {state === 'fail' && (
                  <p className="est-need" role="alert">
                    {t.contact.failTitle}.{' '}
                    <a href={telegramLink(leadText(lead))} target="_blank" rel="noopener" className="link">
                      {t.cta.telegram}
                    </a>
                  </p>
                )}
              </form>
            )}
            <p className="est-note">{e.note}</p>
          </div>
        </aside>
      </div>
      {isEmpty(b) ? null : <span className="sr">{text}</span>}
    </section>
  );
}
