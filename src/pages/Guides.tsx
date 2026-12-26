import { useLang } from '@/i18n';
import { dateText } from '@/i18n/format';
import { GUIDES, pathOf } from '@/data/pages';
import { filled } from '@/content';
import { useText } from '@/content/useText';
import { Day } from '@/components/site/Day';
import { PageHead } from '@/components/site/PageHead';
import { Row } from '@/components/site/Row';
import { ContactSection } from '@/sections/ContactSection';

export default function Guides() {
  const { t } = useLang();
  const text = useText('guides');
  return (
    <>
      <PageHead title={text.title} lead={filled(t, text.lead)} scene="far" long />
      <Day>
        <ul className="wrap svc-rows guide-rows">
          {GUIDES.map(g => (
            <Row
              key={g.id}
              to={pathOf(g.id)}
              name={t.pages[g.id]}
              about={<span className="svc-text">{filled(t, text.items[g.id])}</span>}
              side={<small>{dateText(t, g.updated)}</small>}
            />
          ))}
        </ul>
      </Day>
      <ContactSection />
    </>
  );
}
