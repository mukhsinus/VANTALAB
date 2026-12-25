import { useLang } from '@/i18n';
import { A } from '@/lib/nav';
import { PageHead } from '@/components/site/PageHead';

/** 404: страница провалилась, но дорога назад на месте. */
export function Lost() {
  const { t } = useLang();
  return (
    <PageHead title={t.notFound.title} lead={t.notFound.text} scene="lost" tall>
      <div className="hero-cta" data-own-cta="">
        <A to="/" className="btn">
          {t.notFound.home}
        </A>
        <A to="/portfolio" className="btn btn-line">
          {t.work.all}
        </A>
      </div>
    </PageHead>
  );
}
