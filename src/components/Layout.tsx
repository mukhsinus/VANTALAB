import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { loadText } from '@/content';
import { useLang } from '@/i18n';
import { scrollToTarget, startScroll, useIsoLayoutEffect, useScroll } from '@/lib/motion';
import { applyMeta, pageMeta } from '@/lib/seo';
import { trackPage } from '@/lib/track';
import { Footer } from './site/Footer';
import { Header } from './site/Header';
import { MobileBar } from './site/MobileBar';
import { StageCanvas } from './site/StageCanvas';

const positions = new Map<string, number>();

/** Top of the page on a new page, the old place on "back", the anchor when there is one. */
function useScrollPosition() {
  const location = useLocation();
  const type = useNavigationType();
  const current = useRef(location.key);
  // Written while the page is scrolled: by the time it is replaced, the browser has already clamped the value.
  useScroll(y => void positions.set(current.current, y));
  useIsoLayoutEffect(() => {
    const { hash, key, state } = location;
    current.current = key;
    if ((state as { keepScroll?: boolean } | null)?.keepScroll) return;
    const saved = type === 'POP' ? positions.get(key) : undefined;
    const target = saved ?? (hash ? document.getElementById(hash.slice(1)) : null) ?? (type === 'POP' ? null : 0);
    if (target === null) return;
    scrollToTarget(target, { instant: true });
    // Fonts and pinned sections settle a moment later: land precisely.
    if (target !== 0) requestAnimationFrame(() => scrollToTarget(target, { instant: true }));
  }, [location.key]);
}

export default function Layout() {
  const { lang, path, t } = useLang();
  useEffect(() => startScroll(), []);
  useScrollPosition();

  useEffect(() => {
    let on = true;
    void loadText(lang, path).then(text => {
      if (!on) return;
      applyMeta(pageMeta({ lang, path, t, text }), lang, path);
      trackPage(window.location.href);
    });
    return () => {
      on = false;
    };
  }, [lang, path, t]);

  return (
    <>
      <a href="#main" className="skip">
        {t.nav.skip}
      </a>
      <StageCanvas />
      <Header />
      <div className="page">
        <main id="main">
          <Suspense fallback={<div className="min-h-screen" />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
      <MobileBar />
    </>
  );
}
