/**
 * Аналитика. Чтобы включить, задайте VITE_YM_ID (Яндекс Метрика) и/или VITE_GA_ID (Google Analytics)
 * в переменных окружения Cloudflare Pages. Без них сайт ничего не загружает и никуда не отправляет.
 *
 * Цели: lead_sent, lead_failed, telegram, whatsapp, phone, email, estimate_start, estimate_send, case_open, case_live.
 */
type Fn = (...args: unknown[]) => void;
type W = Window & { ym?: Fn & { a?: unknown[]; l?: number }; gtag?: Fn; dataLayer?: unknown[] };

const YM = Number(import.meta.env.VITE_YM_ID) || 0;
const GA = (import.meta.env.VITE_GA_ID as string | undefined) || '';

function script(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function startAnalytics() {
  const w = window as W;
  if (YM && !w.ym) {
    const queue: unknown[] = [];
    const ym: W['ym'] = (...args) => void queue.push(args);
    ym.a = queue;
    ym.l = Date.now();
    w.ym = ym;
    script('https://mc.yandex.ru/metrika/tag.js');
    ym(YM, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  if (GA && !w.gtag) {
    w.dataLayer = [];
    // gtag.js reads the `arguments` object itself, so a rest array would be ignored.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', GA);
    script(`https://www.googletagmanager.com/gtag/js?id=${GA}`);
  }
}

export function track(goal: string, params: Record<string, unknown> = {}) {
  const w = window as W;
  if (YM) w.ym?.(YM, 'reachGoal', goal, params);
  if (GA) w.gtag?.('event', goal, params);
}

export function trackPage(url: string) {
  const w = window as W;
  if (YM) w.ym?.(YM, 'hit', url);
  if (GA) w.gtag?.('event', 'page_view', { page_location: url });
}
