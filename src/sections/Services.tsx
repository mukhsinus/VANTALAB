import { Fragment, type ReactNode } from 'react';
import { useLang } from '@/i18n';
import { priceFrom } from '@/i18n/format';
import { pathOf, type OfferId } from '@/data/pages';
import { SERVICES, type ServiceId } from '@/data/pricing';
import { termText } from '@/lib/brief';
import { A } from '@/lib/nav';
import { ArrowRight } from '@/components/site/icons';
import { Row } from '@/components/site/Row';
import { Pull, Rise } from '@/components/site/text';

/** Маленькие сцены: чем занят каждый тип сайта, пока вы спите. Только CSS. */
const SCENES: Record<ServiceId, ReactNode> = {
  landing: (
    <span className="sc sc-landing">
      <i /> <i /> <i /> <b />
    </span>
  ),
  corporate: (
    <span className="sc sc-corporate">
      <i /> <i /> <i /> <i />
    </span>
  ),
  shop: (
    <span className="sc sc-shop">
      <i /> <i /> <i /> <b />
    </span>
  ),
  webapp: (
    <span className="sc sc-webapp">
      <i /> <i /> <i /> <i /> <i /> <i /> <i />
    </span>
  ),
  bot: (
    <span className="sc sc-bot">
      <i /> <i /> <i />
    </span>
  ),
};

/** Куда ведёт строка прайса. */
const PAGE: Record<ServiceId, OfferId> = {
  landing: 'landing',
  corporate: 'corporate-website',
  shop: 'online-store',
  webapp: 'software',
  bot: 'telegram-bot',
};

export function ServiceRows({ detailed = false }: { detailed?: boolean }) {
  const { t } = useLang();
  return (
    <>
      <ul className="svc-rows" data-detailed={detailed}>
        {SERVICES.map(s => {
          const copy = t.services.items[s.id];
          return (
            <Row
              key={s.id}
              to={pathOf(PAGE[s.id])}
              name={copy.name}
              scene={SCENES[s.id]}
              about={
                <>
                  <span className="svc-text">{copy.text}</span>{' '}
                  {detailed && (
                    <span className="svc-list">
                      {copy.features.map(f => (
                        <Fragment key={f}>
                          <span>{f}</span>{' '}
                        </Fragment>
                      ))}
                    </span>
                  )}
                </>
              }
              side={
                <>
                  <strong>{priceFrom(t, s.usd)}</strong> <small>{termText(t, s.id)}</small>
                </>
              }
            />
          );
        })}
      </ul>
      <p className="svc-more">
        {(['crm', 'mvp'] as const).map(id => (
          <A key={id} to={pathOf(id)} className="link">
            {t.pages[id]}
            <ArrowRight />
          </A>
        ))}
      </p>
    </>
  );
}

export function ServicesSection() {
  const { t } = useLang();
  return (
    <section className="wrap" id="services">
      <div className="sec-head">
        <Pull>{t.services.title}</Pull>
        <Rise as="p" className="t-lead" delay={120}>
          {t.services.lead}
        </Rise>
      </div>
      <ServiceRows />
    </section>
  );
}
