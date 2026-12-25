import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLang } from '@/i18n';
import { reducedMotion, useOnScreen } from '@/lib/motion';
import { A } from '@/lib/nav';
import { Mark } from '@/components/site/Logo';
import { Pull, Rise } from '@/components/site/text';

const TICK = 3600;

/** Место элемента внутри общего блока, без учёта анимации самих элементов. */
function placeIn(root: HTMLElement, el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** Форма на сайте → искра → сообщение в чате владельца. Показывает то, за что клиент платит. */
function LeadFlow() {
  const { t } = useLang();
  const copy = t.outcomes.leads;
  const ref = useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, '-15%');
  const [n, setN] = useState(1);
  const [line, setLine] = useState({ d: '', w: 1, h: 1 });
  const count = copy.feed.length;
  const busy = on && n < count;

  useEffect(() => {
    if (!on) return;
    if (reducedMotion()) {
      setN(count);
      return;
    }
    const id = setInterval(() => setN(v => (v > count ? 1 : v + 1)), TICK);
    return () => clearInterval(id);
  }, [on, count]);

  // The spark leaves the real button and lands exactly where the next message will appear.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const build = () => {
      const from = placeIn(root, root.querySelector('em')!);
      const to = placeIn(root, root.querySelectorAll<HTMLElement>('li')[Math.min(n, count - 1)]);
      const side = to.x - from.x - from.w > 24;
      const a = side ? [from.x + from.w, from.y + from.h / 2] : [from.x + from.w * 0.5, from.y + from.h];
      const b = side ? [to.x, to.y + to.h / 2] : [to.x + to.w * 0.62, to.y];
      const c = side
        ? [a[0] + (b[0] - a[0]) * 0.62, a[1] + 70, b[0] - (b[0] - a[0]) * 0.72, b[1] - 40]
        : [a[0] + 10, a[1] + (b[1] - a[1]) * 0.6, b[0] + 70, b[1] - (b[1] - a[1]) * 0.5];
      setLine({ d: `M${a}C${c[0]} ${c[1]} ${c[2]} ${c[3]} ${b}`, w: root.offsetWidth, h: root.offsetHeight });
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(root);
    return () => ro.disconnect();
  }, [n, count]);

  const now = copy.feed[n % count];
  return (
    <div ref={ref} className="flow" data-on={busy} aria-label={copy.sample} role="img">
      <div className="flow-form" key={n % count}>
        <i>
          <b style={{ '--c': now.body.length } as CSSProperties}>{now.body}</b>
        </i>
        <i>
          <b style={{ '--c': now.who.length, '--w': '1.1s' } as CSSProperties}>{now.who}</b>
        </i>
        <em>{t.contact.send}</em>
      </div>
      <svg className="flow-path" viewBox={`0 0 ${line.w} ${line.h}`} key={`p${n}`} aria-hidden="true">
        <path d={line.d} className="flow-track" />
        <path d={line.d} pathLength="1" className="flow-spark" />
      </svg>
      <div className="flow-phone">
        <header>
          <Mark />
          <strong>{copy.bot}</strong>
        </header>
        <ul>
          {copy.feed.map((m, i) => (
            <li key={m.head} data-in={i < n ? '' : undefined}>
              <strong>{m.head}</strong>
              <span>{m.body}</span>
              <span>
                {m.who}, +998 90 ··· ·· {42 + i * 13}
              </span>
              <time>{m.at}</time>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

type Proof = { value: number; kind: 'time' | 'weight' };

/** Сколько грузилась эта страница. На медленном канале честнее показать вес: он от связи не зависит. */
function measurePage(): Proof | null {
  const paint = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
  const time = Math.max(paint, largest) / 1000;
  if (time > 0 && time < 2.5) return { value: time, kind: 'time' };
  const files = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
  const bytes = files.reduce((sum, f) => sum + (f as PerformanceResourceTiming).encodedBodySize, 0);
  return bytes > 0 ? { value: Math.round(bytes / 1024), kind: 'weight' } : null;
}
let largest = 0;

/** Настоящее время открытия у этого посетителя. Счётчик идёт ровно столько, сколько грузилась страница. */
function RealSpeed() {
  const { t, lang } = useLang();
  const s = t.outcomes.speed;
  const ref = useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, '-12%');
  const [proof, setProof] = useState<Proof | null>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')) return;
    const po = new PerformanceObserver(list => {
      largest = list.getEntries().at(-1)?.startTime ?? largest;
    });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
    return () => po.disconnect();
  }, []);

  useEffect(() => {
    if (!on) return;
    const p = measurePage();
    setProof(p);
    if (!p) return;
    if (reducedMotion()) return setShown(p.value);
    const run = p.kind === 'time' ? p.value * 1000 : 900;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / run);
      setShown(p.value * (p.kind === 'time' ? k : 1 - (1 - k) ** 4));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  const time = proof?.kind !== 'weight';
  const text = time ? shown.toFixed(2) : String(Math.round(shown));
  return (
    <div ref={ref} className="speed">
      <p className="speed-now" data-kind={proof?.kind}>
        <span className="t-num">{lang === 'en' ? text : text.replace('.', ',')}</span>
        <span className="t-num speed-unit">{time ? s.unit : s.weightUnit}</span>
        <small>{time ? s.measured : s.weight}</small>
      </p>
    </div>
  );
}

/** Одно и то же место на трёх языках: ширина букв подстраивается, кнопка не меняется. */
function OneButton() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, '-10%');
  const [i, setI] = useState(0);
  const words = t.outcomes.langs.words;
  useEffect(() => {
    if (!on || reducedMotion()) return;
    const id = setInterval(() => setI(v => (v + 1) % words.length), 2200);
    return () => clearInterval(id);
  }, [on, words.length]);
  return (
    <div ref={ref} className="same-box">
      <A to="/#estimate" className="same" aria-label={t.cta.estimate}>
        {words.map((w, k) => (
          <span key={w} data-on={k === i} data-long={w.length > 12} aria-hidden="true">
            {w}
          </span>
        ))}
      </A>
    </div>
  );
}

export function Outcomes() {
  const { t } = useLang();
  const o = t.outcomes;
  return (
    <section className="gain night solid">
      <div className="wrap">
        <Pull>{o.title}</Pull>
        <div className="gain-main">
          <Rise className="gain-text">
            <h3 className="t-3">{o.leads.title}</h3>
            <p>{o.leads.text}</p>
          </Rise>
          <LeadFlow />
        </div>
        <div className="gain-pair">
          <div className="gain-cell">
            <RealSpeed />
            <Rise className="gain-text">
              <h3 className="t-3">{o.speed.title}</h3>
              <p>
                {o.speed.text} {o.speed.gl}
              </p>
            </Rise>
          </div>
          <div className="gain-cell">
            <OneButton />
            <Rise className="gain-text">
              <h3 className="t-3">{o.langs.title}</h3>
              <p>{o.langs.text}</p>
            </Rise>
          </div>
        </div>
      </div>
    </section>
  );
}
