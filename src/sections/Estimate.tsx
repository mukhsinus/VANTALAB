import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLang } from '@/i18n';
import { money, priceFrom } from '@/i18n/format';
import { betterFit, FEATURES, service, SERVICES, type ServiceId } from '@/data/pricing';
import { telegramLink } from '@/data/site';
import { composeBrief, EMPTY, isEmpty, setBrief, termText, toggle, useBrief, type Brief } from '@/lib/brief';
import { useKit } from '@/lib/kit';
import { reducedMotion, useOnScreen } from '@/lib/motion';
import { track } from '@/lib/track';
import { ArrowRight, Telegram } from '@/components/site/icons';
import { LeadField, LeadMore } from '@/components/site/LeadField';
import { Pull, Rise, Stop } from '@/components/site/text';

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

interface AskProps {
  line: string;
  /** Nobody has touched the estimator yet: the field types these examples by itself. */
  demo: string[] | null;
  onDemo: (line: string) => void;
  onLine: (line: string) => void;
}

/** One line about the business. While it is empty, it shows how it works. */
function Ask({ line, demo, onDemo, onLine }: AskProps) {
  const { t } = useLang();
  const e = t.estimate;
  const box = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(box, '0px 0px -20% 0px');
  const [text, setText] = useState(line);
  const [hint, setHint] = useState('');
  const [focus, setFocus] = useState(false);
  const sent = useRef(line);
  const wait = useRef<ReturnType<typeof setTimeout>>();

  const commit = (s: string) => {
    clearTimeout(wait.current);
    if (s === sent.current) return;
    sent.current = s;
    onLine(s);
  };
  const type = (s: string) => {
    setText(s);
    clearTimeout(wait.current);
    // A half-typed word means nothing yet: the site changes with whole words, or when the typing stops.
    if (!s || /[\s,.]$/.test(s)) commit(s);
    else wait.current = setTimeout(() => commit(s), 420);
  };

  // The line can also be changed from outside: by an example or by coming from a case.
  useEffect(() => {
    if (line === sent.current) return;
    sent.current = line;
    setText(line);
  }, [line]);

  const run = !!demo && seen && !focus;
  const lines = demo?.join('|');
  const show = useRef(onDemo);
  show.current = onDemo;
  useEffect(() => {
    if (!demo || reducedMotion()) {
      if (demo) show.current(demo[0]);
      return setHint('');
    }
    if (!run) return setHint('');
    const list = demo;
    let i = 0;
    let n = 0;
    let back = false;
    let timer = setTimeout(step, 600);
    function step() {
      const full = list[i % list.length];
      n += back ? -2 : 1;
      const typed = full.slice(0, Math.max(0, n));
      setHint(typed);
      let pause = back ? 16 : 45 + Math.random() * 45;
      if (!back && (n >= full.length || /[\s,]$/.test(typed))) show.current(typed);
      if (!back && n >= full.length) {
        back = true;
        pause = 8200;
      } else if (back && n <= 0) {
        back = false;
        n = 0;
        i++;
        pause = 450;
      }
      timer = setTimeout(step, pause);
    }
    return () => clearTimeout(timer);
    // The list is made anew on every render: its words are what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, lines]);

  /** The round key: takes the example that is being typed as one's own, or simply ends the typing. */
  const build = () => {
    track('estimate_key');
    const s = text.trim() || demo?.find(x => hint && x.startsWith(hint)) || e.tries[0][1];
    setText(s);
    commit(s);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <div ref={box} className="est-ask">
      <label htmlFor="est-about" className="t-3">
        {e.about}
      </label>
      <div className="est-about">
        <input
          id="est-about"
          name="about"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={160}
          placeholder={hint || e.aboutHint}
          data-live={!!hint}
          value={text}
          onChange={ev => type(ev.target.value)}
          onKeyDown={ev => ev.key === 'Enter' && ev.currentTarget.blur()}
          onFocus={() => setFocus(true)}
          onBlur={() => {
            setFocus(false);
            commit(text);
          }}
        />
        <button type="button" className="est-key" data-rest="" aria-label={e.build} onClick={build}>
          <ArrowRight />
        </button>
      </div>
      <div className="est-tries">
        {e.tries.map(([label, full]) => (
          <button
            key={label}
            type="button"
            aria-pressed={line === full}
            onClick={() => {
              track('estimate_try', { label });
              commit(full);
              setText(full);
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface EstimateProps {
  /** On the page of one service it is chosen beforehand. It becomes the visitor's own choice with their first touch. */
  preset?: ServiceId;
  /** The example that the empty field types on that page. */
  example?: string;
}

export function Estimate({ preset, example }: EstimateProps) {
  const { t, lang } = useLang();
  const e = t.estimate;
  const root = useRef<HTMLElement>(null);
  const kit = useKit(root);
  const own = useBrief();
  const fresh = isEmpty(own);
  const b = useMemo<Brief>(() => (fresh && preset ? { ...EMPTY, kind: preset } : own), [fresh, preset, own]);
  const lines = composeBrief(t, b);
  const text = lines.join('\n');
  const kind = b.kind && b.kind !== 'help' ? service(b.kind) : null;
  const upgrade = betterFit(b.kind, b.features);
  const [sent, setSent] = useState('');
  const [demo, setDemo] = useState('');
  const started = useRef(false);

  const sketch = useMemo(() => {
    if (!kit) return null;
    if (!fresh) return kit.sketchOf(b);
    if (demo) return kit.sketchOf({ ...b, ...kit.applyLine(b, demo) });
    return { ...kit.sketchOf(b), raw: true };
  }, [kit, fresh, b, demo]);

  const change = (patch: Partial<Brief>) => {
    if (!started.current) {
      started.current = true;
      track('estimate_start');
    }
    setBrief(fresh && preset ? { kind: preset, ...patch } : patch);
  };
  const colors = kit && !fresh ? kit.palettes(b) : [];
  const now = b.colors ?? colors[0];

  return (
    <section ref={root} className="wrap est" id="estimate" data-own-cta="">
      <div className="sec-head">
        <Pull>{e.title}</Pull>
        <Rise as="p" className="t-lead" delay={120}>
          {e.lead}
        </Rise>
      </div>

      <div className="est-grid">
        <Ask
          line={b.line}
          demo={fresh && kit ? (example ? [example] : e.tries.map(([, full]) => full)) : null}
          onDemo={setDemo}
          onLine={line => change(kit ? kit.applyLine(b, line) : { line })}
        />

        <div className="est-side" data-sent={!!sent}>
          <div className="est-view night" data-holds-top="">
            {kit && sketch && <kit.Mini sketch={sketch} lang={lang} />}
          </div>
          <aside className="est-panel night">
            <p className="est-cap">{e.sketch}</p>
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

            <LeadField from="estimate" label={e.or} onSent={setSent} />
            {sent && <LeadMore contact={sent} ask="when" />}
            {!fresh && (
              <details className="est-msg">
                <summary>{e.message}</summary>
                <p className="bubble">
                  {lines.map(l => (
                    <span key={l}>{l}</span>
                  ))}
                </p>
              </details>
            )}
            {!sent && <p className="est-note">{e.note}</p>}
          </aside>
        </div>

        <div className="est-pick">
          <fieldset>
            <legend className="t-3">
              {e.what}
              <Stop />
            </legend>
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
                    <strong>{t.services.items[s.id].name}</strong> <small>{priceFrom(t, s.usd)}</small>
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
            <legend className="t-3">
              {e.features}
              <Stop />
            </legend>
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
          {colors.length > 0 && (
            <fieldset className="est-colors">
              <legend className="t-3">{e.colors}</legend>
              <div>
                {colors.map((p, i) => (
                  <label key={p.join()} style={{ '--c1': p[0], '--c2': p[2], '--c3': p[1] } as CSSProperties}>
                    <input
                      type="radio"
                      name="colors"
                      className="sr"
                      aria-label={`${e.colors} ${i + 1}`}
                      checked={now?.join() === p.join()}
                      onChange={() => change({ colors: i ? p : null })}
                    />
                    <span />
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {kind && (
            <div className="est-bar night">
              <span>
                <strong>{priceFrom(t, kind.usd)}</strong> <small>{termText(t, kind.id)}</small>
              </span>{' '}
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
      </div>
      <p className="sr" aria-live="polite">
        {kind ? `${t.services.items[kind.id].name}: ${priceFrom(t, kind.usd)}, ${termText(t, kind.id)}` : ''}
      </p>
    </section>
  );
}
