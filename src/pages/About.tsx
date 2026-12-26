import { useLang } from '@/i18n';
import { filled } from '@/content';
import { useText } from '@/content/useText';
import { A } from '@/lib/nav';
import { SITE } from '@/data/site';
import { Day } from '@/components/site/Day';
import { PageHead } from '@/components/site/PageHead';
import { Rich } from '@/components/site/Rich';
import { Pull, Rise } from '@/components/site/text';
import { ContactSection } from '@/sections/ContactSection';
import { Team } from '@/sections/People';

export default function About() {
  const { t } = useLang();
  const text = useText('about');
  return (
    <>
      <PageHead title={text.title} lead={filled(t, text.lead)} scene="orbit" tall>
        <div className="hero-cta" data-own-cta="">
          <A to="/portfolio" className="btn">
            {t.work.all}
          </A>
        </div>
      </PageHead>
      <Day>
        <section className="wrap">
          <dl className="sheet">
            {text.facts.map(([name, value]) => (
              <Rise key={name}>
                <dt>{name}</dt>
                <dd>
                  <Rich>{value}</Rich>
                </dd>
              </Rise>
            ))}
          </dl>
        </section>
        {SITE.showTeam && <Team />}
        <section className="wrap split">
          <Pull>{text.values.title}</Pull>
          <ul className="pieces">
            {text.values.items.map(([name, about]) => (
              <Rise as="li" key={name}>
                <h3 className="t-3">{name}</h3>
                <p>
                  <Rich>{about}</Rich>
                </p>
              </Rise>
            ))}
          </ul>
        </section>
        <section className="wrap">
          <Pull>{text.fit.title}</Pull>
          <div className="fit">
            {[text.fit.yes, text.fit.no].map(([name, items], i) => (
              <div key={name} className={i ? undefined : 'night'}>
                <h3 className="t-3">{name}</h3>
                <ul>
                  {items.map(x => (
                    <li key={x}>
                      <Rich>{x}</Rich>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </Day>
      <ContactSection />
    </>
  );
}
