import { useCallback, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLang } from '@/i18n';
import { dateText } from '@/i18n/format';
import { guideById, GUIDES, type Guide } from '@/data/pages';
import { telegramLink } from '@/data/site';
import { filled } from '@/content';
import type { GuideText } from '@/content/types';
import { useText } from '@/content/useText';
import { A } from '@/lib/nav';
import { scrollToTarget, useScroll } from '@/lib/motion';
import { track } from '@/lib/track';
import { Telegram } from '@/components/site/icons';
import { Day } from '@/components/site/Day';
import { PageHead } from '@/components/site/PageHead';
import { Blocks } from '@/components/site/Rich';
import { Pull } from '@/components/site/text';
import { ContactSection } from '@/sections/ContactSection';
import { Faq } from '@/sections/Faq';
import { Lost } from '@/sections/Lost';
import { Related } from '@/sections/Related';

/** Содержание: чёрная точка спускается по линии вместе с чтением. */
function Contents({ text }: { text: GuideText }) {
  const { t } = useLang();
  const list = useRef<HTMLOListElement>(null);
  const [now, setNow] = useState(0);

  const draw = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const line = window.innerHeight * 0.38;
    const tops = text.parts.map(p => document.getElementById(p.id)?.getBoundingClientRect().top ?? 1e9);
    const end = document.getElementById('article')?.getBoundingClientRect().bottom ?? 1e9;
    const i = Math.max(0, tops.filter(y => y <= line).length - 1);
    const next = tops[i + 1] ?? end;
    const share = Math.min(1, Math.max(0, (line - tops[i]) / Math.max(1, next - tops[i])));
    const items = [...el.children] as HTMLElement[];
    const mid = (li?: HTMLElement) => (li ? li.offsetTop + li.offsetHeight / 2 : el.offsetHeight);
    const y = mid(items[i]) + (mid(items[i + 1]) - mid(items[i])) * share;
    el.parentElement!.style.setProperty('--y', `${y.toFixed(1)}px`);
    setNow(i);
  }, [text]);
  useScroll(draw);

  return (
    <nav className="toc" aria-label={t.guides.contents}>
      <h2 className="t-small">{t.guides.contents}</h2>
      <div className="toc-list">
        <ol ref={list}>
          {text.parts.map((p, i) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                aria-current={i === now ? 'true' : undefined}
                onClick={e => {
                  e.preventDefault();
                  history.replaceState(history.state, '', `#${p.id}`);
                  scrollToTarget(document.getElementById(p.id)!, { offset: -96 });
                }}
              >
                {p.title}
              </a>
            </li>
          ))}
        </ol>
        <i className="toc-dot" data-rest="" data-cost="0.25" aria-hidden="true" />
      </div>
    </nav>
  );
}

function View({ guide }: { guide: Guide }) {
  const { t } = useLang();
  const text = useText('guide');
  const g = t.guides;
  return (
    <>
      <PageHead title={text.title} lead={filled(t, text.lead)} scene="far" long>
        <p className="t-small guide-meta">
          <A to="/guides" className="link">
            {t.nav.guides}
          </A>
          <time dateTime={guide.updated}>{g.checked.replace('{x}', dateText(t, guide.updated))}</time>
        </p>
      </PageHead>
      <Day>
        <div className="wrap guide">
          <Contents text={text} />
          <article id="article" className="article">
            {text.parts.map(p => (
              <section key={p.id} id={p.id}>
                <h2>{p.title}</h2>
                <Blocks body={p.body} />
              </section>
            ))}
            {text.sources && (
              <section className="sources">
                <h2 className="t-3">{g.sources}</h2>
                <ul>
                  {text.sources.map(([name, url]) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noopener" className="in-link">
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>
        <div className="wrap">
          <aside className="want night" data-own-cta="">
            <Pull>{g.author}</Pull>
            <p>{g.authorText}</p>
            <div className="hero-cta">
              <a
                className="btn"
                href={telegramLink(t.cta.greeting)}
                target="_blank"
                rel="noopener"
                onClick={() => track('telegram', { from: guide.id })}
              >
                <Telegram />
                {t.cta.telegram}
              </a>
              <A to="/#estimate" className="btn btn-line">
                {t.cta.estimate}
              </A>
            </div>
          </aside>
        </div>
        {text.faq && <Faq items={text.faq} />}
        <Related
          groups={[
            [g.offers, guide.offers],
            [g.more, GUIDES.filter(x => x !== guide).map(x => x.id)],
          ]}
        />
      </Day>
      <ContactSection />
    </>
  );
}

export default function GuidePage() {
  const { id } = useParams();
  const guide = guideById(id);
  return guide ? <View key={guide.id} guide={guide} /> : <Lost />;
}
