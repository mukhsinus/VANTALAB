import { useId, useState } from 'react';
import { useLang } from '@/i18n';
import type { Answer } from '@/content/types';
import { Plus } from '@/components/site/icons';
import { Rich } from '@/components/site/Rich';
import { Pull } from '@/components/site/text';

/** Без списка показывает общие вопросы о студии. */
export function Faq({ items }: { items?: Answer[] }) {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section className="wrap faq" id="faq">
      <Pull>{t.faq.title}</Pull>
      <div className="faq-list">
        {(items ?? t.faq.items).map((item, i) => {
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
                  <span className="faq-mark" data-rest="" data-cost="0.6">
                    <Plus />
                  </span>
                </button>
              </h3>
              <div id={`${id}a${i}`} role="region" aria-labelledby={`${id}q${i}`} className="faq-body">
                <div>
                  <p>
                    <Rich>{item.a}</Rich>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
