import { lazy, type ComponentType } from 'react';
import { loadTextOf } from '@/content';
import { splitPath } from '@/i18n';

type Loader = () => Promise<{ default: ComponentType }>;

/**
 * A page that renders synchronously once its chunk is here. That is what lets the
 * prerendered HTML hydrate without a flash and lets transitions start with the page ready.
 */
function page(load: Loader) {
  let Ready: ComponentType | null = null;
  const preload: Loader = () =>
    load().then(m => {
      Ready = m.default;
      return m;
    });
  const Lazy = lazy(preload);
  const Page = () => (Ready ? <Ready /> : <Lazy />);
  return Object.assign(Page, { preload });
}

export const Home = page(() => import('./pages/Index'));
export const Services = page(() => import('./pages/Services'));
export const Portfolio = page(() => import('./pages/Portfolio'));
export const CasePage = page(() => import('./pages/Case'));
export const Contact = page(() => import('./pages/Contact'));
export const About = page(() => import('./pages/About'));
export const OfferPage = page(() => import('./pages/Offer'));
export const Guides = page(() => import('./pages/Guides'));
export const GuidePage = page(() => import('./pages/Guide'));
export const NotFound = page(() => import('./pages/NotFound'));

const PAGES = {
  '/': Home,
  '/services': Services,
  '/portfolio': Portfolio,
  '/contact': Contact,
  '/about': About,
  '/guides': Guides,
};
const CHILDREN = { services: OfferPage, portfolio: CasePage, guides: GuidePage };

/** Everything a page needs to appear at once: its code and, if it has one, its own text in this language. */
export async function preloadRoute(pathname: string): Promise<void> {
  const clean = pathname.split(/[?#]/)[0];
  const { path } = splitPath(clean);
  const parent = path.match(/^\/(\w+)\/[^/]+$/)?.[1];
  const target = PAGES[path as keyof typeof PAGES] ?? CHILDREN[parent as keyof typeof CHILDREN] ?? NotFound;
  await Promise.all([target.preload(), loadTextOf(clean)]);
}
