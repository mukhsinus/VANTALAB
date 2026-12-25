import { useId, useState } from 'react';
import { useLang } from '@/i18n';
import { faqAnswers } from '@/lib/seo';
import { Plus } from '@/components/site/icons';
import { Pull } from '@/components/site/text';

export function Faq() {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section className="wrap faq" id="faq">
      <Pull>{t.faq.title}</Pull>
      <div className="faq-list">
        {faqAnswers(t).map((item, i) => {
          const on = open === i;
          return (
            <div key={item.q} className="faq-item" data-open={on}>
              <h3>
                <button
                  type="button"
                  id={`${id}q${i}`}
                  aria-expanded={on}
                  aria-controls={`${id}a${i}`}
                  onClick={() => setOpen(on ? -1 : i)}
                >
                  {item.q}
                  <Plus />
                </button>
              </h3>
              <div id={`${id}a${i}`} role="region" aria-labelledby={`${id}q${i}`} className="faq-body">
                <div>
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
