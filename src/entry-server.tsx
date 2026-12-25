import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { LANGS, loadDict, localize, splitPath } from './i18n';
import { absolute, headTags, pageMeta, PATHS } from './lib/seo';
import { preloadRoute } from './routes';

/** Готовая страница для сборки: разметка, теги <head> и структурированные данные. */
export async function render(url: string) {
  const { lang, path } = splitPath(url);
  const [t] = await Promise.all([loadDict(lang), preloadRoute(url)]);
  const app = renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
  const meta = pageMeta({ lang, path, t });
  return { app, lang, meta, tags: headTags(meta, lang, path) };
}

export { absolute, LANGS, localize, PATHS };
