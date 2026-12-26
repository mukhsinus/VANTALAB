import { useRef, useState, type CSSProperties } from 'react';
import { useLang } from '@/i18n';
import { caseById, PROVEN, type Case } from '@/data/cases';
import { detailShot } from '@/data/shots';
import { inert, useMedia, useOnScreen } from '@/lib/motion';
import { track } from '@/lib/track';
import { Check } from '@/components/site/Check';
import { Pull, Rise } from '@/components/site/text';

const ITEMS = PROVEN.map(id => caseById(id)!);

function Shot({ item }: { item: Case }) {
  const { t } = useLang();
  const shot = detailShot(item.id);
  if (!shot) return null;
  return (
    <img
      src={shot.src}
      srcSet={shot.srcSet}
      sizes="(min-width: 1000px) 56vw, 92vw"
      width={shot.width}
      height={shot.height}
      alt={`${item.name}, ${t.proof.shot}`}
      loading="lazy"
      decoding="async"
    />
  );
}

/** Four live sites and one action on each. What the visitor will see there is shown on the right beforehand. */
export function Proof() {
  const { t, lang } = useLang();
  const list = useRef<HTMLOListElement>(null);
  const near = useOnScreen(list, '-18%');
  const wide = useMedia('(min-width: 1000px)');
  const [opened, setOpened] = useState([0]);
  // Beside the list there is room for one picture. On a phone nothing closes by itself, or the page would jump under the finger.
  const now = wide ? opened.slice(-1) : opened;
  // A picture is downloaded only for a row that has been opened or is about to be.
  const [seen, setSeen] = useState([0]);
  const want = (i: number) => setSeen(s => (s.includes(i) ? s : [...s, i]));
  const show = (i: number) => {
    want(i);
    setOpened(o => (o.includes(i) && !wide ? o.filter(x => x !== i) : [...o.filter(x => x !== i), i]));
    track('check_show', { id: ITEMS[i].id });
  };
  return (
    <section className="proof night solid" aria-labelledby="proof-title">
      <div className="wrap">
        <div className="sec-head">
          <Pull id="proof-title">{t.proof.title}</Pull>
          <Rise as="p" className="t-lead" delay={120}>
            {t.proof.lead}
          </Rise>
        </div>
        <ol ref={list} className="proof-list" style={{ '--tint': ITEMS[now[0] ?? 0].tint } as CSSProperties}>
          {ITEMS.map((c, i) => (
            <li key={c.id} data-open={now.includes(i)}>
              <h3>
                <button
                  type="button"
                  aria-expanded={now.includes(i)}
                  aria-controls={`proof-${c.id}`}
                  onPointerEnter={() => want(i)}
                  onFocus={() => want(i)}
                  onClick={() => show(i)}
                >
                  <span>{c.name}</span>
                  <small>{c.detail?.title[lang]}</small>
                </button>
              </h3>
              <div id={`proof-${c.id}`} className="proof-body" {...inert(!now.includes(i))}>
                <div>
                  <div className="proof-shot">{seen.includes(i) && <Shot item={c} />}</div>
                  <Check item={c} from="home" on={near && now.includes(i)} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
