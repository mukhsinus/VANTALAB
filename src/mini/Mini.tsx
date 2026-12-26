import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '@/i18n';
import type { FeatureId, ServiceId } from '@/data/pricing';
import { useOnScreen } from '@/lib/motion';
import { Telegram } from '@/components/site/icons';
import { ART } from './art';
import { fit, LOOK, paint, PENCIL, spacing } from './look';
import { addressOf } from './parse';
import { useDirector } from './director';
import { COPY, type Palette, type TradeId } from './trades';
import { LABEL, som, WORDS } from './words';
import '@/styles/mini.css';

/** What the visitor has told about the future project so far. */
export interface Sketch {
  trade: TradeId;
  name: string;
  kind: ServiceId;
  features: FeatureId[];
  pal: Palette;
  /** Nothing is known yet: only the pencil lines of a page are shown. */
  raw: boolean;
}

const LANGS: Lang[] = ['ru', 'uz', 'en'];
const TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00'];

/** Types the new text over the old one, letter by letter. */
function Typed({ value }: { value: string }) {
  const [shown, set] = useState(value);
  const cur = useRef(value);
  useEffect(() => {
    if (cur.current === value) return;
    const id = setInterval(() => {
      const s = cur.current;
      const next = value.startsWith(s) ? value.slice(0, s.length + 1) : s.slice(0, -1);
      cur.current = next;
      set(next);
      if (next === value) clearInterval(id);
    }, 34);
    return () => clearInterval(id);
  }, [value]);
  return <>{shown || '\u00a0'}</>;
}

/** Keeps the previous value on stage for a moment, so that it can leave instead of vanishing. */
function useGhost<T>(key: string, value: T, ms: number) {
  const last = useRef({ key, value });
  const [ghost, set] = useState<{ key: string; value: T } | null>(null);
  useEffect(() => {
    const old = last.current;
    last.current = { key, value };
    if (old.key === key) return;
    set(old);
    const id = setTimeout(() => set(null), ms);
    return () => clearTimeout(id);
    // The value belongs to the key: a fresh object with the same key is not a change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ms]);
  return ghost && ghost.key !== key ? ghost : null;
}

export function Art({ id, view = '0 0 100 100' }: { id: TradeId; view?: string }) {
  return (
    <svg viewBox={view} className="m-art">
      {ART[id].map((s, i) => (
        <path
          key={i}
          d={s.d}
          className={s.spin ? 'm-spin' : undefined}
          style={{ '--i': i } as CSSProperties}
          fill={s.f ? `var(--m${s.f})` : 'none'}
          stroke={s.l ? `var(--m${s.l})` : undefined}
          strokeWidth={s.w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function Words({ children }: { children: string }) {
  return (
    <>
      {children.split(' ').map((w, i) => (
        <span key={i} className="m-w" style={{ '--i': i } as CSSProperties}>
          <span>{w}</span>{' '}
        </span>
      ))}
    </>
  );
}

function Hero({ trade, lang, raw, out = false }: { trade: TradeId; lang: Lang; raw: boolean; out?: boolean }) {
  const look = LOOK[trade];
  const [title, text, button] = COPY[trade][lang];
  // The unit is one per cent of the preview's width.
  const size = fit(
    title,
    look,
    lang,
    look.hero === 'poster'
      ? { width: 90, height: 27, lines: 3, max: 15 }
      : look.hero === 'center'
        ? { width: 58, height: 24, lines: 3, max: 9.6 }
        : { width: 55, height: 26, lines: 3, max: 9.4 },
  );
  return (
    <div className="m-hero" data-look={look.hero} data-raw={raw} data-out={out || undefined}>
      <div className="m-pic">
        <Art id={trade} />
      </div>
      {look.hero === 'center' && (
        <div className="m-pic">
          <Art id={trade} />
        </div>
      )}
      <div
        className="m-title"
        key={lang}
        style={
          {
            '--size': size.toFixed(2),
            fontStretch: `${look.wide}%`,
            fontWeight: look.bold,
            textTransform: look.caps ? 'uppercase' : undefined,
            letterSpacing: `${spacing(look)}em`,
          } as CSSProperties
        }
      >
        <Words>{title}</Words>
      </div>
      <div className="m-say" key={`${lang}t`}>
        <span>{text}</span>
        <b className="m-btn">{button}</b>
      </div>
    </div>
  );
}

/** A part of the page. It is always there, only folded: that is what lets it grow smoothly. */
function Block({ id, on, children }: { id: string; on: boolean; children: ReactNode }) {
  return (
    <div className="m-block" data-id={id} data-on={on}>
      <div>
        <div className="m-in">{children}</div>
      </div>
    </div>
  );
}

const CROPS = ['0 0 100 100', '34 14 58 58', '2 38 58 58', '44 44 52 52'];

function useDay(lang: Lang) {
  return useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      return { name: WORDS[lang].days[d.getDay()], n: d.getDate() };
    });
  }, [lang]);
}

function Bot({ s, lang, name }: { s: Sketch; lang: Lang; name: string }) {
  const w = WORDS[lang];
  const c = COPY[s.trade][lang];
  const p = COPY[s.trade].price;
  const cost = (i: number) => (typeof p[i] === 'number' ? som(p[i], lang) : p[i][LANGS.indexOf(lang)]);
  const has = (f: FeatureId) => s.features.includes(f);
  return (
    <div className="m-phone">
      <div className="m-phone-top">
        <i>{name.charAt(0)}</i>
        <span>
          <b>{name}</b>
          <small>{w.chat}</small>
        </span>
      </div>
      <div className="m-chat">
        <div className="m-msgs">
          <p className="m-msg" data-id="hello" key={`h${lang}`}>
            <b>{c[0]}</b>
            {c[1]}
          </p>
          <p className="m-keys" data-id="langs" data-on={has('langs')}>
            {LANGS.map(l => (
              <b key={l} data-now={l === lang}>
                {l.toUpperCase()}
              </b>
            ))}
          </p>
          <p className="m-keys m-two" data-id="goods" data-on={has('catalog')}>
            {[3, 4, 5, 6].map((k, i) => (
              <b key={k} data-tap={i === 1 || undefined}>
                {c[k]}
                <small>{cost(i)}</small>
              </b>
            ))}
          </p>
          <div className="m-step" data-id="booking" data-on={has('booking')}>
            <p className="m-msg">{w.pick}</p>
            <p className="m-keys">
              {TIMES.slice(1, 4).map((x, i) => (
                <b key={x} data-tap={i === 2 || undefined}>
                  {x}
                </b>
              ))}
            </p>
            <p className="m-msg m-late">{w.booked}: 14:30</p>
          </div>
          <div className="m-step" data-id="pay" data-on={has('pay')}>
            <p className="m-msg m-bill">
              <b>{c[4]}</b>
              {cost(1)}
              <em data-tap="">
                <span>{w.payDo}</span>
                <span>{w.paid}</span>
              </em>
            </p>
          </div>
          <p className="m-msg" data-id="account" data-on={has('account')}>
            <b>{w.hello}</b>
            {w.orders}: 3. {w.bonus}: 120
          </p>
          <p className="m-msg m-me" data-id="form" data-on={has('tg')}>
            {w.phone}
          </p>
          <p className="m-sticker" data-id="motion" data-on={has('motion')}>
            <Art id={s.trade} />
          </p>
        </div>
      </div>
      <div className="m-write">{c[2]}</div>
    </div>
  );
}

export function Mini({ sketch: s, lang: own }: { sketch: Sketch; lang: Lang }) {
  const root = useRef<HTMLDivElement>(null);
  const live = useOnScreen(root, '10%');
  const [lang, setLang] = useState(own);
  useEffect(() => setLang(own), [own]);
  const has = (f: FeatureId) => s.features.includes(f);
  const bot = s.kind === 'bot';
  const app = s.kind === 'webapp';
  const shop = s.kind === 'shop';

  const w = WORDS[lang];
  const c = COPY[s.trade][lang];
  const p = COPY[s.trade].price;
  const cost = (i: number) => (typeof p[i] === 'number' ? som(p[i], lang) : p[i][LANGS.indexOf(lang)]);
  const label = s.trade === 'any' ? w.you : LABEL[s.trade][lang];
  const name = s.name || label;
  const days = useDay(lang);
  const items = [c[3], c[4], c[5], c[6]];
  const same = items[0] === items[1];
  const item = (i: number) => (same ? `${items[i]} ${i + 1}` : items[i]);

  useDirector(root, { live, kind: s.kind, features: s.features, trade: s.trade, raw: s.raw }, setLang, own);
  const old = useGhost(s.trade, { trade: s.trade, raw: s.raw }, 520);

  return (
    <div
      ref={root}
      className="mini"
      data-kind={s.kind}
      data-raw={s.raw}
      data-motion={has('motion')}
      style={paint(s.raw ? PENCIL : s.pal) as CSSProperties}
      aria-hidden="true"
    >
      <div className="mini-bar">
        <i />
        <i />
        <i />
        <span>
          <Typed value={addressOf(s.name) || WORDS[own].address} />
        </span>
      </div>
      <div className="mini-view">
        <div className="mini-site">
          <div className="m-rail">
            {[0, 1, 2, 3, 4].map(i => (
              <i key={i} data-now={i === 0} />
            ))}
          </div>
          <div className="m-page">
            <div className="m-top">
              <span className="m-logo">
                <i />
                <b>
                  <Typed value={name} />
                </b>
              </span>
              <span className="m-nav">
                {(has('catalog') || shop) && <span>{w.catalog}</span>}
                {has('booking') && <span>{w.booking}</span>}
                {w.nav.map(x => (
                  <span key={x}>{x}</span>
                ))}
              </span>
              <span className="m-langs" data-id="langs" data-on={has('langs')}>
                <span>
                  {LANGS.map(l => (
                    <b key={l} data-now={l === lang} data-tap={l !== own && l === LANGS.find(x => x !== own) ? '' : undefined}>
                      {l.toUpperCase()}
                    </b>
                  ))}
                </span>
              </span>
              <span className="m-cart" data-on={shop || has('pay') || has('catalog')}>
                <svg viewBox="0 0 20 20">
                  <path d="M3 5h14l-1.6 8.2a2 2 0 0 1-2 1.6H6.6a2 2 0 0 1-2-1.6L3 5Zm4 0a3 3 0 0 1 6 0" />
                </svg>
                <i />
              </span>
            </div>

            <Block id="hero" on={!app}>
              <div className="m-stage">
                {old && <Hero key={old.key} trade={old.value.trade} raw={old.value.raw} lang={lang} out />}
                <Hero key={s.trade} trade={s.trade} raw={s.raw} lang={lang} />
              </div>
            </Block>

            <Block id="board" on={app}>
              <div className="m-board">
                <div className="m-rows">
                  <b>{w.today}</b>
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} style={{ '--i': i } as CSSProperties}>
                      <i />
                      <span>{item(i)}</span>
                      <small>{w.people[i]}</small>
                      <em data-s={i % 3}>{w.statuses[i % 3]}</em>
                    </span>
                  ))}
                </div>
                <div className="m-chart">
                  {[42, 66, 38, 74, 58, 90, 70].map((h, i) => (
                    <i key={i} style={{ '--h': h, '--i': i } as CSSProperties} />
                  ))}
                </div>
              </div>
            </Block>

            <Block id="list" on={s.kind === 'corporate'}>
              <div className="m-list">
                {[0, 1, 2, 3].map(i => (
                  <span key={i}>
                    <b>{item(i)}</b>
                    <svg viewBox="0 0 20 20">
                      <path d="M5 15 15 5M7 5h8v8" />
                    </svg>
                  </span>
                ))}
              </div>
            </Block>

            <Block id="goods" on={has('catalog') || shop}>
              <b className="m-h">{w.goods}</b>
              <div className="m-goods">
                {CROPS.map((v, i) => (
                  <span key={v} className="m-card" data-n={i}>
                    <span className="m-shot">
                      <Art id={s.trade} view={v} />
                    </span>
                    <b>{item(i)}</b>
                    <small data-price={i === 0 || undefined}>{cost(i)}</small>
                    <i data-tap={i === 1 || undefined} />
                  </span>
                ))}
              </div>
            </Block>

            <Block id="booking" on={has('booking')}>
              <div className="m-book">
                <b className="m-h">{w.pick}</b>
                <div className="m-days">
                  {days.map((d, i) => (
                    <span key={d.n} data-now={i === 1}>
                      <small>{d.name}</small>
                      {d.n}
                    </span>
                  ))}
                </div>
                <div className="m-times">
                  {TIMES.map(x => (
                    <span key={x} data-tap={x === '14:30' ? '' : undefined}>
                      {x}
                    </span>
                  ))}
                </div>
                <div className="m-yes">
                  <Tick />
                  {w.booked}: {lang === 'en' ? days[1].name : days[1].name.toLowerCase()}, 14:30
                </div>
              </div>
            </Block>

            <Block id="pay" on={has('pay')}>
              <div className="m-pay">
                <span className="m-total">
                  <small>
                    {w.pay}, {item(1).toLowerCase()}
                  </small>
                  <b>{typeof p[1] === 'number' ? cost(1) : som(500, lang)}</b>
                </span>
                <span className="m-ways">
                  <b data-now="true">Payme</b>
                  <b>Click</b>
                  <b>Uzum</b>
                </span>
                <span className="m-go" data-tap="">
                  <span>{w.payDo}</span>
                  <span>
                    <Tick />
                    {w.paid}
                  </span>
                </span>
              </div>
            </Block>

            <Block id="account" on={has('account')}>
              <div className="m-user">
                <i>{w.people[0].charAt(0)}</i>
                <b>{w.hello}</b>
                <span>
                  <small>{w.orders}</small>3
                </span>
                <span>
                  <small>{w.bonus}</small>120
                </span>
              </div>
            </Block>

            <Block id="form" on={!app}>
              <div className="m-form">
                <b>{w.form}</b>
                <span className="m-field">
                  <span>{w.phone}</span>
                  <em data-tap="">
                    <span>{w.send}</span>
                    <span>{w.sent}</span>
                  </em>
                </span>
              </div>
            </Block>
          </div>
        </div>

        <div className="mini-bot">
          <div className="m-pic">
            <Art key={s.trade} id={s.trade} />
          </div>
          {bot && <Bot s={s} lang={lang} name={name} />}
        </div>

        <div className="m-back" data-id="crm">
          <b className="m-back-h">CRM</b>
          <div className="m-lanes">
            {w.stages.map((x, i) => (
              <span key={x}>
                <small>{x}</small>
                {i === 0 && (
                  <b className="m-deal" data-tap="">
                    {item(1)}
                    <small>{w.people[0]}</small>
                  </b>
                )}
                {i === 1 && (
                  <b>
                    {item(0)}
                    <small>{w.people[1]}</small>
                  </b>
                )}
                {i === 2 && (
                  <b>
                    {item(3)}
                    <small>{w.people[2]}</small>
                  </b>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="m-back" data-id="admin">
          <b className="m-back-h">{w.admin}</b>
          <div className="m-edit">
            <span>{item(0)}</span>
            <span className="m-price">
              <span>{cost(0)}</span>
              <span>{typeof p[0] === 'number' ? som(p[0] + Math.max(1, Math.round(p[0] * 0.1)), lang) : cost(0)}</span>
            </span>
            <em data-tap="">+</em>
          </div>
          <p className="m-yes">
            <Tick />
            {w.saved}
          </p>
        </div>

        <div className="m-toast">
          <i>
            <Telegram />
          </i>
          <span>
            <b>{w.lead}</b>
            {name}: {w.people[0]}, {w.phone}
          </span>
        </div>

        <svg className="m-hand" viewBox="0 0 24 24">
          <path d="M5 2.5 19.5 12l-6.6 1.3 3.6 7-2.9 1.4-3.5-7L5 19.4z" />
        </svg>
      </div>
    </div>
  );
}

const Tick = () => (
  <svg viewBox="0 0 20 20" className="m-tick">
    <path d="m4 10.5 4 4 8-9" />
  </svg>
);
