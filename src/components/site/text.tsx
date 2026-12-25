import { useEffect, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { reducedMotion, useReveal } from '@/lib/motion';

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
  const words = children.split(' ');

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
      {words.map((w, i) => (
        <span key={`${w}${i}`}>
          <span className="w" style={{ '--i': i } as CSSProperties}>
            <span>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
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
