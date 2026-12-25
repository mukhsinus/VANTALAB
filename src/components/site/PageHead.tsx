import { useRef, type ReactNode } from 'react';
import type { SceneName } from '@/gl/stage';
import { useStageWindow } from './StageCanvas';
import { Pull, Rise } from './text';

interface Props {
  title: string;
  lead?: string;
  scene: SceneName;
  tall?: boolean;
  children?: ReactNode;
}

/** Начало внутренней страницы: заголовок поверх живой дыры. Камера прилетает сюда с предыдущей страницы. */
export function PageHead({ title, lead, scene, tall = false, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useStageWindow(ref, scene, 2);
  return (
    <section ref={ref} className="page-head night" data-tall={tall}>
      <div className="wrap">
        <Pull as="h1" className="t-1">
          {title}
        </Pull>
        {lead && (
          <Rise as="p" className="t-lead" delay={140}>
            {lead}
          </Rise>
        )}
        {children && <Rise delay={240}>{children}</Rise>}
      </div>
    </section>
  );
}
