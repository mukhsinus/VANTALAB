import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { loadText } from './content';
import { guideById } from './data/pages';
import { SITE } from './data/site';
import { LANGS, loadDict, localize, splitPath } from './i18n';
import { llms } from './lib/llms';
import { schema } from './lib/schema';
import { absolute, headTags, pageMeta, PATHS } from './lib/seo';
import { preloadRoute } from './routes';

/** Готовая страница для сборки: разметка, теги <head> и структурированные данные. */
export async function render(url: string) {
  const { lang, path } = splitPath(url);
  const [t, text] = await Promise.all([loadDict(lang), loadText(lang, path), preloadRoute(url)]);
  const app = renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
  const meta = pageMeta({ lang, path, t, text });
  return { app, lang, meta, tags: headTags(meta, lang, path), jsonLd: schema({ lang, path, t, text }) };
}

/** Когда страница менялась по-настоящему, а не когда её пересобрали. */
export const changed = (path: string) => guideById(path.replace('/guides/', ''))?.updated ?? SITE.updated;

export { absolute, LANGS, llms, localize, PATHS };
