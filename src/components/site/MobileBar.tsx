import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/i18n';
import { telegramLink } from '@/data/site';
import { inert } from '@/lib/motion';
import { track } from '@/lib/track';
import { Telegram } from './icons';
import { QuickLead } from './QuickLead';

/** Кнопка заявки всегда под большим пальцем: нажали, и она сама стала полем для номера. Уходит, когда на экране есть своя форма. */
export function MobileBar() {
  const { t, lang, path } = useLang();
  const root = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  // The keyboard covers the bottom of the screen, and the bar has to stand on top of it.
  useEffect(() => {
    const v = window.visualViewport;
    if (!busy || !v) return;
    const lift = () =>
      root.current?.style.setProperty('--kb', `${Math.max(0, window.innerHeight - v.height - v.offsetTop).toFixed(0)}px`);
    lift();
    v.addEventListener('resize', lift);
    v.addEventListener('scroll', lift);
    return () => {
      v.removeEventListener('resize', lift);
      v.removeEventListener('scroll', lift);
      root.current?.style.removeProperty('--kb');
    };
  }, [busy]);

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setShow(visible.size === 0);
    });
    const scan = () => {
      io.disconnect();
      visible.clear();
      main.querySelectorAll('[data-own-cta]').forEach(el => io.observe(el));
    };
    scan();
    // Страница может прийти позже адреса, если её файл ещё загружается.
    const pages = new MutationObserver(scan);
    pages.observe(main, { childList: true });
    return () => {
      io.disconnect();
      pages.disconnect();
    };
  }, [path]);

  return (
    <aside ref={root} className="mbar" aria-label={t.cta.lead} data-show={show || busy} {...inert(!show && !busy)}>
      <QuickLead key={lang} place="bar" onOpen={setBusy} />
      <a
        className="btn btn-round"
        href={telegramLink(t.cta.greeting)}
        target="_blank"
        rel="noopener"
        aria-label={t.cta.telegram}
        onClick={() => track('telegram', { from: 'bar' })}
      >
        <Telegram />
      </a>
    </aside>
  );
}
