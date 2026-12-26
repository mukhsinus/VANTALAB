import { useEffect, useRef, type ReactNode } from 'react';
import type { CaseId } from '@/data/cases';
import { stage, type SceneName } from '@/gl/stage';
import { Disc, layersOf } from './Disc';
import { useStageWindow } from './StageCanvas';
import { Pull, Rise } from './text';

interface Props {
  title: string;
  lead?: string;
  scene: SceneName;
  tall?: boolean;
  /** Длинный заголовок: шрифт мельче, а под текстом диск темнее. */
  long?: boolean;
  /** Проекты, о которых эта страница: в диске горят только они. Без списка горят все. */
  lit?: CaseId[];
  children?: ReactNode;
}

/** Пока часть страницы на экране, в диске горят только эти проекты. */
export function useLit(on: boolean, lit: CaseId[] | undefined) {
  const id = useRef({});
  const list = lit?.join();
  useEffect(() => {
    if (!on || !list) return;
    const who = id.current;
    stage.light(who, layersOf(list.split(',') as CaseId[]));
    return () => stage.light(who, null);
  }, [on, list]);
}

/** Начало внутренней страницы: заголовок поверх живой дыры. Камера прилетает сюда с предыдущей страницы. */
export function PageHead({ title, lead, scene, tall = false, long = false, lit, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const on = useStageWindow(ref, scene, 2);
  useLit(on, lit);
  return (
    <section ref={ref} className="page-head night" data-tall={tall} data-long={long}>
      <Disc from="head" only={lit} />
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
