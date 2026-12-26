import { useCallback, useRef, type CSSProperties } from 'react';
import { useLang } from '@/i18n';
import { smooth, useProgress } from '@/lib/motion';
import { DotPortrait } from '@/components/site/DotPortrait';
import { ArrowOut } from '@/components/site/icons';
import { Pull, Rise } from '@/components/site/text';
import ceo from '@/assets/team/ceo-tone.webp';
import cofounder from '@/assets/team/cofounder-tone.webp';

/** Высота дуги в точке x (0..1): узлы процесса лежат ровно на ней. */
const arcY = (x: number) => 1 - 4 * x * (1 - x);

export function Process() {
  const { t } = useLang();
  const root = useRef<HTMLOListElement>(null);
  const steps = t.process.steps;
  const at = (i: number) => (i + 0.5) / steps.length;

  const draw = useCallback(
    (p: number) => {
      const el = root.current;
      if (!el) return;
      const k = smooth(Math.min(1, Math.max(0, (p - 0.2) / 0.46)));
      el.style.setProperty('--p', k.toFixed(4));
      el.style.setProperty('--py', arcY(k).toFixed(4));
      [...el.querySelectorAll<HTMLElement>('li')].forEach((li, i) => {
        li.dataset.on = String(k >= (i + 0.5) / steps.length - 0.02);
      });
    },
    [steps.length],
  );
  useProgress(root, draw, 'pass');

  return (
    <section className="wrap proc">
      <Pull>{t.process.title}</Pull>
      <ol ref={root} className="proc-list">
        <svg className="proc-arc" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 100Q500 -100 1000 100" />
          <path d="M0 100Q500 -100 1000 100" pathLength="1" className="proc-done" />
        </svg>
        <span className="proc-dot" data-rest="" aria-hidden="true" />
        {steps.map((s, i) => (
          <li key={s.name} style={{ '--x': at(i), '--y': arcY(at(i)) } as CSSProperties}>
            <h3 className="t-3">{s.name}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const PEOPLE = [
  { src: ceo, site: 'https://mukhsinus.dev' },
  { src: cofounder, site: 'https://pakhlavon.dev' },
];

export function Team() {
  const { t } = useLang();
  return (
    <section className="wrap team">
      <div className="team-head">
        <Pull>{t.team.title}</Pull>
        <Rise as="p" className="t-lead" delay={120}>
          {t.team.text}
        </Rise>
      </div>
      <div className="team-row">
        {PEOPLE.map((p, i) => {
          const m = t.team.members[i];
          return (
            <figure key={p.site}>
              <DotPortrait src={p.src} label={`${m.role}, VANTA LAB`} />
              <figcaption>
                <h3 className="t-3">{m.role}</h3>
                <p className="team-craft">{m.craft}</p>
                <p>{m.text}</p>
                <a href={p.site} target="_blank" rel="noopener" className="link">
                  {p.site.replace('https://', '')}
                  <ArrowOut />
                </a>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
