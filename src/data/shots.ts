import type { CaseId } from './cases';

/**
 * Скриншоты проектов. Их делает `npm run capture`: открывает каждый сайт, снимает длинную
 * страницу с компьютера и с телефона, а у части проектов и экран с главной функцией.
 * Если телефона или крупного экрана нет, сайт просто не покажет их.
 */
const files = import.meta.glob<string>('../assets/work/*/*.webp', { eager: true, query: '?url', import: 'default' });
const sizes = import.meta.glob<Record<string, [number, number]>>('../assets/work/sizes.json', {
  eager: true,
  import: 'default',
});
const size = Object.values(sizes)[0] ?? {};

export interface Shot {
  src: string;
  /** Та же картинка поменьше: для телефонов и небольших превью. */
  srcSet?: string;
  width: number;
  height: number;
}

function shot(id: CaseId, name: 'desk' | 'desk-t' | 'phone' | 'detail'): Shot | null {
  const src = files[`../assets/work/${id}/${name}.webp`];
  if (!src) return null;
  const [width, height] = size[`${id}/${name}`] ?? [1360, 850];
  const small = files[`../assets/work/${id}/${name}-s.webp`];
  const smallWidth = size[`${id}/${name}-s`]?.[0];
  return { src, width, height, srcSet: small && smallWidth ? `${small} ${smallWidth}w, ${src} ${width}w` : undefined };
}

export const deskShot = (id: CaseId) => shot(id, 'desk')!;
/** Только верх страницы: для ленты на телефоне, где остальное не видно. */
export const topShot = (id: CaseId) => shot(id, 'desk-t');
export const phoneShot = (id: CaseId) => shot(id, 'phone');
export const detailShot = (id: CaseId) => shot(id, 'detail');
