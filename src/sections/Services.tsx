import type { PointerEvent, ReactNode } from 'react';
import { useLang } from '@/i18n';
import { priceFrom } from '@/i18n/format';
import { SERVICES, type Service, type ServiceId } from '@/data/pricing';
import { setBrief, termText } from '@/lib/brief';
import { A } from '@/lib/nav';
import { ArrowRight } from '@/components/site/icons';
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

function Row({ item, detailed }: { item: Service; detailed: boolean }) {
  const { t } = useLang();
  const copy = t.services.items[item.id];
  // The dark layer opens from the point where the cursor came in, like a horizon.
  const enter = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  const body = (
    <>
      <span className="svc-name">{copy.name}</span>
      <span className="svc-about">
        <span className="svc-text">{copy.text}</span>
        {detailed && (
          <span className="svc-list">
            {copy.features.map(f => (
              <span key={f}>{f}</span>
            ))}
          </span>
        )}
      </span>
      <span className="svc-price">
        <strong>{priceFrom(t, item.usd)}</strong>
        <small>{termText(t, item.id)}</small>
      </span>
    </>
  );
  return (
    <li>
      <A
        to="/#estimate"
        className="svc"
        onPointerEnter={enter}
        onPointerLeave={enter}
        onClick={() => setBrief({ kind: item.id })}
      >
        <span className="svc-in">
          {body}
          <span className="svc-go">
            <ArrowRight />
          </span>
        </span>
        <span className="svc-in svc-dark night" aria-hidden="true">
          {body}
          <span className="svc-scene">{SCENES[item.id]}</span>
        </span>
      </A>
    </li>
  );
}

export function ServiceRows({ detailed = false }: { detailed?: boolean }) {
  return (
    <ul className="svc-rows" data-detailed={detailed}>
      {SERVICES.map(s => (
        <Row key={s.id} item={s} detailed={detailed} />
      ))}
    </ul>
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
