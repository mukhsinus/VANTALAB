import { useEffect, useState } from 'react';
import { useLang } from '@/i18n';
import type { Case } from '@/data/cases';
import { reducedMotion } from '@/lib/motion';
import { track } from '@/lib/track';
import { ArrowOut } from './icons';

/** The line types itself once `on` turns true. The rest of it is there from the start and only waits to be seen. */
function Typed({ text, on }: { text: string; on: boolean }) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (!on || reducedMotion()) return setN(text.length);
    let k = 0;
    setN(0);
    const id = window.setInterval(() => {
      setN(++k);
      if (k >= text.length) clearInterval(id);
    }, 38);
    return () => clearInterval(id);
  }, [on, text]);
  return (
    <>
      {text.slice(0, n)}
      <b aria-hidden="true" />
      {n < text.length && <span>{text.slice(n)}</span>}
    </>
  );
}

/** One thing to do on the live site, instead of figures nobody can check. */
export function Check({ item, from, on = false }: { item: Case; from: string; on?: boolean }) {
  const { t, lang } = useLang();
  const [copied, setCopied] = useState(false);
  const c = item.check;
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 4000);
    return () => clearTimeout(id);
  }, [copied]);
  if (!c) return null;
  const paste = c.paste?.[lang];
  const go = () => {
    track('check_open', { id: item.id, from });
    if (paste)
      navigator.clipboard?.writeText(paste).then(
        () => setCopied(true),
        () => undefined,
      );
  };
  return (
    <div className="check">
      <p className="check-act">{c.act[lang]}</p>
      {paste && (
        <p className="check-line" translate="no">
          <Typed text={paste} on={on} />
        </p>
      )}
      <p>{c.see[lang]}</p>
      <a className="btn" href={typeof c.url === 'string' ? c.url : c.url[lang]} target="_blank" rel="noopener" onClick={go}>
        <span aria-live="polite">{copied ? t.proof.copied : paste ? t.proof.copyOpen : t.proof.open}</span>
        <ArrowOut />
      </a>
    </div>
  );
}
