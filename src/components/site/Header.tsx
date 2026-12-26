import { useEffect, useRef, useState } from 'react';
import { LANG_NAMES, LANGS, useLang } from '@/i18n';
import { SITE, telegramLink, whatsappLink } from '@/data/site';
import { A } from '@/lib/nav';
import { inert, lockScroll, useScroll } from '@/lib/motion';
import { track } from '@/lib/track';
import { Mark } from './Logo';
import { QuickLead } from './QuickLead';
import { Telegram, WhatsApp } from './icons';

const LINKS = [
  { to: '/portfolio', key: 'work' },
  { to: '/services', key: 'services' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
] as const;

function Langs({ onPick }: { onPick?: () => void }) {
  const { lang, path, t } = useLang();
  return (
    <div className="langs" role="group" aria-label={t.nav.lang}>
      {LANGS.map(l => (
        <A
          key={l}
          to={path}
          lang={l}
          hrefLang={l}
          keepScroll
          aria-current={l === lang ? 'true' : undefined}
          title={LANG_NAMES[l]}
          onClick={() => {
            // Remembered so the bare domain opens in the visitor's own language next time.
            localStorage.setItem('lang', l);
            onPick?.();
          }}
        >
          {l.toUpperCase()}
        </A>
      ))}
    </div>
  );
}

/** On a phone the visitor's site in the estimator sticks to the top edge: the bar must not cover it. */
const topIsTaken = () =>
  window.innerWidth < 1000 &&
  [...document.querySelectorAll('[data-holds-top]')].some(el => {
    const r = el.getBoundingClientRect();
    return r.top < 40 && r.bottom > 60;
  });

export function Header() {
  const { t, lang, path } = useLang();
  const [open, setOpen] = useState(false);
  /** Somebody is typing a number in the button: nothing moves away. */
  const busy = useRef(false);
  const bar = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Hides while reading down, returns at the first move up.
  useScroll((y, v) => {
    const el = bar.current;
    const button = cta.current;
    if (!el || !button || open) return;
    if (busy.current) el.dataset.hidden = 'false';
    else if (y < 80 || v < -3) el.dataset.hidden = String(topIsTaken());
    else if (v > 3) el.dataset.hidden = 'true';
    button.dataset.hidden = el.dataset.hidden;
    // The bar itself inverts whatever is under it; a solid button has to be told what it stands on.
    const arc = Math.min(160, window.innerWidth * 0.09) * 0.35;
    const onDay = [...document.querySelectorAll('.dome, .relief')].some(d => {
      const r = d.getBoundingClientRect();
      return r.top + arc < 42 && r.bottom - arc > 42;
    });
    button.dataset.tone = onDay ? 'day' : 'night';
  });

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const opener = burger.current;
    menu.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      lockScroll(false);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <header className="contents">
      <div ref={bar} className="top" data-hidden="false" data-open={open}>
        <A to="/" className="brand" aria-label="VANTA LAB">
          <Mark className="brand-mark" />
          <span>VANTA LAB</span>
        </A>
        <nav className="top-nav" aria-label={t.nav.menu}>
          {LINKS.map(l => (
            <A key={l.to} to={l.to} aria-current={path.startsWith(l.to) ? 'page' : undefined}>
              {t.nav[l.key]}
            </A>
          ))}
        </nav>
        <div className="top-side">
          <Langs />
          <span className="top-cta top-gap" aria-hidden="true">
            {t.cta.lead}
          </span>
          <button
            ref={burger}
            type="button"
            className="burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen(o => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div ref={cta} className="top-button" data-hidden="false" data-tone="night">
        <QuickLead
          key={lang}
          place="header"
          onOpen={on => {
            busy.current = on;
            bar.current?.toggleAttribute('data-busy', on);
          }}
        />
      </div>

      <div id="menu" ref={menu} className="menu" data-open={open} {...inert(!open)}>
        <nav>
          {[{ to: '/', key: 'home' as const }, ...LINKS].map((l, i) => (
            <A
              key={l.to}
              to={l.to}
              style={{ transitionDelay: open ? `${160 + i * 55}ms` : '0ms' }}
              aria-current={path === l.to ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {t.nav[l.key]}
            </A>
          ))}
        </nav>
        <div className="menu-foot">
          <A to="/#estimate" className="btn" onClick={() => setOpen(false)}>
            {t.cta.estimate}
          </A>
          <div className="menu-row">
            <a href={telegramLink(t.cta.greeting)} target="_blank" rel="noopener" onClick={() => track('telegram', { from: 'menu' })}>
              <Telegram />
              Telegram
            </a>
            <a href={whatsappLink(t.cta.greeting)} target="_blank" rel="noopener" onClick={() => track('whatsapp', { from: 'menu' })}>
              <WhatsApp />
              {SITE.phone}
            </a>
          </div>
          <Langs onPick={() => setOpen(false)} />
        </div>
      </div>
    </header>
  );
}
