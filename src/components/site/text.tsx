import { Fragment, useEffect, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { reducedMotion, useReveal } from '@/lib/motion';

/** The full stop of a heading. It is never printed: the small black hole of the light half comes to stand here. */
export const Stop = () => <i className="stop" data-rest="" aria-hidden="true" />;

interface PullProps {
  children: string;
  as?: ElementType;
  className?: string;
  id?: string;
}

/**
 * Заголовок, который растягивается под «притяжением»: буквы меняют ширину по оси wdth шрифта.
 * Ширина каждого слова заранее закреплена в em, поэтому строки не переносятся на ходу.
 */
export function Pull({ children, as: Tag = 'h2', className = 't-2', id }: PullProps) {
  const ref = useReveal<HTMLHeadingElement>();
  // «интернет-магазинов» may break after the hyphen: on a phone it is wider than the screen.
  const words = children.split(' ').map(w => w.split(/(?<=-)/));

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let dead = false;
    void document.fonts.ready.then(() => {
      if (dead) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      const list = [...el.querySelectorAll<HTMLElement>('.w')];
      // Measure at full width first, then write: one layout pass for the whole heading.
      const inner = list.map(w => w.firstElementChild as HTMLElement);
      inner.forEach(s => (s.style.cssText = 'transition:none;font-stretch:151%'));
      const widths = inner.map(s => s.offsetWidth / size);
      inner.forEach(s => (s.style.cssText = 'transition:none'));
      list.forEach((w, i) => (w.style.width = `${(widths[i] + 0.004).toFixed(4)}em`));
      // Commit the narrow state before transitions come back, or the heading would animate twice.
      void el.offsetWidth;
      inner.forEach(s => (s.style.cssText = ''));
    });
    return () => {
      dead = true;
    };
  }, [children, ref]);

  return (
    <Tag ref={ref} id={id} className={`pull ${className}`}>
      {words.map((parts, i) => (
        <Fragment key={i}>
          {parts.map((part, k) => (
            <span key={part} className="w" style={{ '--i': i } as CSSProperties}>
              <span>
                {part}
                {i === words.length - 1 && k === parts.length - 1 && <Stop />}
              </span>
            </span>
          ))}
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}

interface RiseProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
}

export function Rise({ children, as: Tag = 'div', className, delay = 0 }: RiseProps) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <Tag ref={ref} data-rise="" className={className} style={delay ? ({ '--d': `${delay}ms` } as CSSProperties) : undefined}>
      {children}
    </Tag>
  );
}
