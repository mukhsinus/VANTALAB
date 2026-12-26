import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/i18n';
import { reducedMotion, useOnScreen } from '@/lib/motion';
import { A } from '@/lib/nav';
import { Pull, Rise } from '@/components/site/text';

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
      <A to="/#estimate" className="same" tabIndex={-1} aria-hidden="true">
        {words.map((w, k) => (
          <span key={w} data-on={k === i} data-long={w.length > 12}>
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
