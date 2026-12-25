import { lazy, type ComponentType } from 'react';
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
export const NotFound = page(() => import('./pages/NotFound'));

export async function preloadRoute(pathname: string): Promise<void> {
  const { path } = splitPath(pathname.split(/[?#]/)[0]);
  const target =
    path === '/'
      ? Home
      : path === '/services'
        ? Services
        : path === '/portfolio'
          ? Portfolio
          : path.startsWith('/portfolio/')
            ? CasePage
            : path === '/contact'
              ? Contact
              : NotFound;
  await target.preload();
}
