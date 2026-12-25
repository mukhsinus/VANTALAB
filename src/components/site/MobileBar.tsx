import { useEffect, useState } from 'react';
import { useLang } from '@/i18n';
import { telegramLink } from '@/data/site';
import { inert } from '@/lib/motion';
import { A } from '@/lib/nav';
import { track } from '@/lib/track';
import { Telegram } from './icons';

/** Кнопка заявки всегда под большим пальцем. Уходит, когда на экране уже есть своя форма. */
export function MobileBar() {
  const { t, path } = useLang();
  const [show, setShow] = useState(false);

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
    <aside className="mbar" aria-label={t.cta.estimate} data-show={show} {...inert(!show)}>
      <A to="/#estimate" className="btn">
        {t.cta.estimate}
      </A>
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
