import { useLang } from '@/i18n';
import { Day } from '@/components/site/Day';
import { PageHead } from '@/components/site/PageHead';
import { ContactSection } from '@/sections/ContactSection';
import { Estimate } from '@/sections/Estimate';
import { Faq } from '@/sections/Faq';
import { Process } from '@/sections/People';
import { ServiceRows } from '@/sections/Services';

export default function Services() {
  const { t } = useLang();
  return (
    <>
      <PageHead title={t.services.title} lead={t.services.lead} scene="orbit" />
      <Day>
        <section className="wrap" aria-label={t.services.title}>
          <ServiceRows detailed />
        </section>
        <Estimate />
        <Process />
        <Faq />
      </Day>
      <ContactSection />
    </>
  );
}
