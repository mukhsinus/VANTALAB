import type { CaseId } from './cases';

/**
 * Скриншоты проектов. Их делает `npm run capture`: открывает каждый сайт, снимает длинную
 * страницу с компьютера и с телефона и кладёт сюда. Если телефона нет, сайт просто не покажет его.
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

function shot(id: CaseId, name: 'desk' | 'phone'): Shot | null {
  const src = files[`../assets/work/${id}/${name}.webp`];
  if (!src) return null;
  const [width, height] = size[`${id}/${name}`] ?? [1360, 850];
  const small = files[`../assets/work/${id}/${name}-s.webp`];
  const smallWidth = size[`${id}/${name}-s`]?.[0];
  return { src, width, height, srcSet: small && smallWidth ? `${small} ${smallWidth}w, ${src} ${width}w` : undefined };
}

export const deskShot = (id: CaseId) => shot(id, 'desk')!;
export const phoneShot = (id: CaseId) => shot(id, 'phone');
