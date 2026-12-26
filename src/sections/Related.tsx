import { useLang } from '@/i18n';
import { pathOf, type PageId } from '@/data/pages';
import { A } from '@/lib/nav';
import { ArrowRight } from '@/components/site/icons';

/** Куда пойти дальше: соседние услуги и гайды короткими именами. */
export function Related({ groups }: { groups: [title: string, ids: PageId[]][] }) {
  const { t } = useLang();
  return (
    <nav className="wrap related" aria-label={groups.map(([title]) => title).join(', ')}>
      {groups.map(([title, ids]) => (
        <div key={title}>
          <h2 className="t-3">{title}</h2>
          <ul>
            {ids.map(id => (
              <li key={id}>
                <A to={pathOf(id)} data-rest-host="">
                  {t.pages[id]}
                  <span className="related-go" data-rest="" data-cost="1.4">
                    <ArrowRight />
                  </span>
                </A>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
