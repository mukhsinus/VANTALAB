import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/i18n';
import { GUIDES, OFFERS, pathOf, type PageId } from '@/data/pages';
import { SITE, phoneLink, telegramLink, whatsappLink } from '@/data/site';
import { A } from '@/lib/nav';
import { finePointer, reducedMotion, useOnScreen } from '@/lib/motion';
import { track } from '@/lib/track';

function TashkentTime() {
  const [now, set] = useState('');
  useEffect(() => {
    const f = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit' });
    const tick = () => set(f.format(new Date()));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{now || '\u00a0'}</span>;
}

const WORD = 'VANTA LAB';

/** Буквы толстеют и расширяются рядом с курсором: та же вариативная ось, что и в заголовках. */
function Pressure() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, '20%');
  useEffect(() => {
    const el = ref.current;
    if (!el || !on || !finePointer() || reducedMotion()) return;
    const letters = [...el.querySelectorAll<HTMLElement>('span')];
    const cur = letters.map(() => 0);
    let x = -1e4;
    let y = 0;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    const frame = () => {
      const box = el.getBoundingClientRect();
      const reach = box.width * 0.2;
      const near = Math.max(0, 1 - Math.max(0, Math.abs(y - box.top - box.height / 2) - box.height / 2) / 260);
      const mids = letters.map(l => {
        const r = l.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      letters.forEach((l, i) => {
        const goal = near * Math.exp(-(((mids[i] - x) / reach) ** 2));
        cur[i] += (goal - cur[i]) * 0.11;
        l.style.fontStretch = `${(62 + cur[i] * 89).toFixed(1)}%`;
        l.style.fontWeight = String(Math.round(420 + cur[i] * 460));
      });
      raf = requestAnimationFrame(frame);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, [on]);
  return (
    <div ref={ref} className="pressure" aria-hidden="true">
      {[...WORD].map((c, i) => (
        <span key={i}>{c === ' ' ? '\u00a0' : c}</span>
      ))}
    </div>
  );
}

const STUDIO = [
  ['/portfolio', 'work'],
  ['/services', 'services'],
  ['/about', 'about'],
  ['/guides', 'guides'],
  ['/contact', 'contact'],
] as const;

/** Столбец ссылок на свои страницы. */
function Column({ title, ids }: { title: string; ids: PageId[] }) {
  const { t } = useLang();
  return (
    <nav className="foot-col" aria-label={title}>
      <h2>{title}</h2>
      {ids.map(id => (
        <A key={id} to={pathOf(id)}>
          {t.pages[id]}
        </A>
      ))}
    </nav>
  );
}

export function Footer() {
  const { t } = useLang();
  const f = t.footer;
  return (
    <footer className="foot night">
      <div className="wrap foot-grid">
        <div className="foot-tag">
          <p>{f.tagline}</p>
          <p className="foot-time">
            {f.time}
            <TashkentTime />
          </p>
        </div>
        <Column title={f.services} ids={OFFERS.map(o => o.id)} />
        <Column title={f.guides} ids={GUIDES.map(g => g.id)} />
        <nav className="foot-col" aria-label={f.studio}>
          <h2>{f.studio}</h2>
          {STUDIO.map(([to, key]) => (
            <A key={to} to={to}>
              {t.nav[key]}
            </A>
          ))}
        </nav>
        <div className="foot-col">
          <h2>{f.contacts}</h2>
          <a href={telegramLink(t.cta.greeting)} target="_blank" rel="noopener" onClick={() => track('telegram', { from: 'footer' })}>
            Telegram
          </a>
          <a href={whatsappLink(t.cta.greeting)} target="_blank" rel="noopener" onClick={() => track('whatsapp', { from: 'footer' })}>
            WhatsApp
          </a>
          <a href={phoneLink} onClick={() => track('phone', { from: 'footer' })}>
            {SITE.phone}
          </a>
          <a href={`mailto:${SITE.email}`} onClick={() => track('email', { from: 'footer' })}>
            {SITE.email}
          </a>
        </div>
      </div>
      <Pressure />
      <p className="wrap foot-legal">© VANTA LAB. {f.rights}</p>
    </footer>
  );
}
