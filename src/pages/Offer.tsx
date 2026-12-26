import { useParams } from 'react-router-dom';
import { useLang } from '@/i18n';
import { priceFrom } from '@/i18n/format';
import { caseById } from '@/data/cases';
import { offerById, OFFERS, type Offer } from '@/data/pages';
import { service } from '@/data/pricing';
import { filled } from '@/content';
import { useText } from '@/content/useText';
import { termText } from '@/lib/brief';
import { A } from '@/lib/nav';
import { CaseCard } from '@/components/site/CaseCard';
import { Day } from '@/components/site/Day';
import { PageHead } from '@/components/site/PageHead';
import { Rich } from '@/components/site/Rich';
import { Pull, Rise } from '@/components/site/text';
import { ContactSection } from '@/sections/ContactSection';
import { Estimate } from '@/sections/Estimate';
import { Faq } from '@/sections/Faq';
import { Lost } from '@/sections/Lost';
import { Process } from '@/sections/People';
import { Related } from '@/sections/Related';
import { Relief } from '@/sections/Relief';

function View({ offer }: { offer: Offer }) {
  const { t } = useLang();
  const text = useText('offer');
  const s = service(offer.kind);
  return (
    <>
      <PageHead title={text.title} lead={filled(t, text.lead)} scene="offer" long lit={offer.cases}>
        <dl className="facts">
          <div>
            <dt>{t.offer.price}</dt>
            <dd>{priceFrom(t, s.usd)}</dd>
          </div>
          <div>
            <dt>{t.offer.term}</dt>
            <dd>{termText(t, s.id)}</dd>
          </div>
          <div>
            <dt>{t.offer.reply}</dt>
            <dd>{t.offer.replyIn}</dd>
          </div>
        </dl>
        <div className="hero-cta" data-own-cta="">
          <A to="#estimate" className="btn">
            {t.cta.estimate}
          </A>
        </div>
      </PageHead>
      <Relief text={text} kind={offer.kind} lit={offer.cases} />
      <Day plain>
        <section className="wrap split">
          <Pull>{text.inside.title}</Pull>
          <ul className="pieces">
            {text.inside.items.map(([name, about]) => (
              <Rise as="li" key={name}>
                <h3 className="t-3">{name}</h3>
                <p>
                  <Rich>{about}</Rich>
                </p>
              </Rise>
            ))}
          </ul>
        </section>
        <section className="wrap offer-works" data-n={offer.cases.length}>
          <Pull>{text.works}</Pull>
          <ul className="pgrid">
            {offer.cases.map(id => (
              <CaseCard key={id} item={caseById(id)!} from={offer.id} as="h3" />
            ))}
          </ul>
        </section>
        <section className="wrap split offer-price">
          <div>
            <Pull>{text.price.title}</Pull>
            <p className="t-num offer-sum">{priceFrom(t, s.usd)}</p>
            <p>
              <Rich>{text.price.text}</Rich>
            </p>
          </div>
          <ul className="pieces" data-one="">
            {text.price.items.map(([name, about]) => (
              <Rise as="li" key={name}>
                <h3 className="t-3">{name}</h3>
                <p>
                  <Rich>{about}</Rich>
                </p>
              </Rise>
            ))}
          </ul>
        </section>
        <Estimate preset={offer.kind} example={text.demo} />
        <Process />
        <Faq items={text.faq} />
        <Related
          groups={[
            [t.offer.guides, offer.guides],
            [t.offer.others, OFFERS.filter(o => o !== offer).map(o => o.id)],
          ]}
        />
      </Day>
      <ContactSection />
    </>
  );
}

export default function OfferPage() {
  const { id } = useParams();
  const offer = offerById(id);
  return offer ? <View key={offer.id} offer={offer} /> : <Lost />;
}
