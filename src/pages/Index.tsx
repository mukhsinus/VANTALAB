import { Dawn } from '@/components/site/Dawn';
import { Day } from '@/components/site/Day';
import { SITE } from '@/data/site';
import { ContactSection } from '@/sections/ContactSection';
import { Estimate } from '@/sections/Estimate';
import { Faq } from '@/sections/Faq';
import { Hero } from '@/sections/Hero';
import { Night } from '@/sections/Night';
import { Outcomes } from '@/sections/Outcomes';
import { Process, Team } from '@/sections/People';
import { Proof } from '@/sections/Proof';
import { ServicesSection } from '@/sections/Services';
import { Work } from '@/sections/Work';

export default function Index() {
  return (
    <>
      <Hero />
      <Work />
      <Proof />
      <Outcomes />
      <Night />
      <Dawn />
      <Day>
        <ServicesSection />
        <Estimate />
        <Process />
        {SITE.showTeam && <Team />}
        <Faq />
      </Day>
      <ContactSection />
    </>
  );
}
