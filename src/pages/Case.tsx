import { useCallback, useRef, type CSSProperties } from 'react';
import { useParams } from 'react-router-dom';
import { useLang } from '@/i18n';
import { duration, plural } from '@/i18n/format';
import { CASES, caseById, siteLabel, type Case } from '@/data/cases';
import { deskShot, detailShot, phoneShot } from '@/data/shots';
import { presetFrom } from '@/lib/brief';
import { A } from '@/lib/nav';
import { span, useProgress } from '@/lib/motion';
import { track } from '@/lib/track';
import { Day } from '@/components/site/Day';
import { Check } from '@/components/site/Check';
import { ArrowOut, ArrowRight } from '@/components/site/icons';
import { LeadField } from '@/components/site/LeadField';
import { Screens } from '@/components/site/Screens';
import { Pull, Rise, Stop } from '@/components/site/text';
import { Lost } from '@/sections/Lost';

const PEOPLE_KEY = ['one', 'few', 'many'] as const;

/** Прокрутка страницы листает сам проект: сначала компьютер, следом телефон. */
function Show({ item }: { item: Case }) {
  const root = useRef<HTMLDivElement>(null);
  const desk = deskShot(item.id);
  const phone = phoneShot(item.id);
  const draw = useCallback((p: number) => {
    const el = root.current;
    if (!el) return;
    el.style.setProperty('--s', span(p, 0.06, 0.94).toFixed(4));
    el.style.setProperty('--in', span(p, 0, 0.16).toFixed(4));
  }, []);
  useProgress(root, draw);
  return (
    <div
      ref={root}
      className="show"
      style={{ '--ratio': desk.height / desk.width, '--ratio-phone': phone ? phone.height / phone.width : 0 } as CSSProperties}
    >
      <div className="show-pin">
        <Screens
          item={item}
          eager="phone"
          sizes="(min-width: 768px) min(100vw, 100rem), 60vw"
          phoneSizes="(min-width: 768px) 19vw, 68vw"
        />
      </div>
    </div>
  );
}

/**
 * Главная функция проекта крупным планом. На телефоне снимок шире экрана
 * и проезжает слева направо вместе с прокруткой, чтобы в нём можно было прочитать текст.
 */
function Detail({ item }: { item: Case }) {
  const { lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const shot = detailShot(item.id);
  const draw = useCallback((p: number) => root.current?.style.setProperty('--p', span(p, 0.28, 0.72).toFixed(4)), []);
  useProgress(root, draw, 'pass');
  if (!item.detail || !shot) return null;
  return (
    <section ref={root} className="case-detail">
      <Rise className="case-detail-text">
        <h2 className="t-3">{item.detail.title[lang]}</h2>
        <p>{item.detail.text[lang]}</p>
      </Rise>
      <Rise className="case-detail-shot" delay={120}>
        <img
          src={shot.src}
          srcSet={shot.srcSet}
          sizes="(min-width: 900px) 60vw, 150vw"
          width={shot.width}
          height={shot.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </Rise>
    </section>
  );
}

function View({ item }: { item: Case }) {
  const { t, lang } = useLang();
  const c = t.caseStudy;
  const next = CASES[(CASES.indexOf(item) + 1) % CASES.length];
  const want = () => {
    presetFrom(item.id);
    track('case_want', { id: item.id });
  };
  return (
    <article className="case" style={{ '--tint': item.tint } as CSSProperties}>
      <header className="case-head night solid">
        <div className="case-glow" aria-hidden="true" />
        <div className="wrap">
          <Pull as="h1" className="t-1">
            {item.name}
          </Pull>
          <div className="case-intro">
            <Rise as="p" className="t-lead" delay={120}>
              {item.line[lang]}
            </Rise>
            <Rise as="dl" className="facts" delay={180}>
              <div>
                <dt>{t.kinds[item.kind]}</dt>
                <dd>{duration(t, item.term)}</dd>
              </div>
              <div>
                <dt>{c.team}</dt>
                <dd>
                  {item.team} {c.people[PEOPLE_KEY[plural(item.team)]]}
                </dd>
              </div>
            </Rise>
            <Rise className="hero-cta" delay={240}>
              <a
                href={item.url}
                aria-label={`${siteLabel(item, t.work.live)}, ${item.name}`}
                target="_blank"
                rel="noopener"
                className="btn"
                data-own-cta=""
                onClick={() => track('case_live', { id: item.id })}
              >
                {siteLabel(item, t.work.live)}
                <ArrowOut />
              </a>
              <A to="/#estimate" className="btn btn-line" onClick={want}>
                {c.want}
              </A>
            </Rise>
          </div>
        </div>
        <Show item={item} />
      </header>

      <Day>
        <div className="wrap case-body">
          <section>
            <h2 className="t-3">
              {c.task}
              <Stop />
            </h2>
            <p className="case-big">{item.task[lang]}</p>
          </section>
          <section>
            <h2 className="t-3">
              {c.built}
              <Stop />
            </h2>
            <p className="case-big">{item.built[lang]}</p>
          </section>
          <Detail item={item} />
          {item.check && (
            <section>
              <h2 className="t-3">
                {t.proof.self}
                <Stop />
              </h2>
              <Check item={item} from="case" />
            </section>
          )}
          <section>
            <h2 className="t-3">
              {c.inside}
              <Stop />
            </h2>
            <ul className="case-inside">
              {item.inside[lang].map(x => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          {item.figures && (
            <section>
              <h2 className="t-3">
                {c.result}
                <Stop />
              </h2>
              <dl className="case-figures">
                {item.figures.map(f => (
                  <div key={f.label.en}>
                    <dt>{f.label[lang]}</dt>
                    <dd className="t-num">{typeof f.value === 'string' ? f.value : f.value[lang]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section>
            <h2 className="t-3">
              {c.stack}
              <Stop />
            </h2>
            <p>{item.stack.join(', ')}</p>
          </section>
        </div>
        <div className="wrap">
          <div className="want night" data-own-cta="">
            <Pull>{c.want}</Pull>
            <p>{c.wantText}</p>
            <LeadField from="case" label={t.contact.phone} about={t.estimate.msg.like.replace('{x}', item.name)} />
            <A to="/#estimate" className="link" onClick={want}>
              {t.cta.estimate}
              <ArrowRight />
            </A>
          </div>
        </div>
      </Day>

      <A to={`/portfolio/${next.id}`} className="next night solid" style={{ '--tint': next.tint } as CSSProperties}>
        <span className="wrap">
          <span className="next-label">{c.next}</span>
          <span className="next-name">
            {next.name}
            <ArrowRight />
          </span>
          <Screens item={next} phone={false} />
        </span>
      </A>
    </article>
  );
}

export default function CasePage() {
  const { id = '' } = useParams();
  const item = caseById(id);
  return item ? <View key={item.id} item={item} /> : <Lost />;
}
