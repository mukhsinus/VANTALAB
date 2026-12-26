/**
 * Превращает собранное приложение в обычные HTML-страницы: их читают Яндекс, Google и превью ссылок
 * в Telegram, а посетитель видит текст до того, как загрузится JavaScript.
 *
 * Запускается сам в конце `vite build` (см. vite.config.ts).
 */
import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const printTag = tag => {
  if (tag[0] === 'title') return `<title>${esc(tag[1])}</title>`;
  if (tag[0] === 'meta') return `<meta ${tag[1]}="${tag[2]}" content="${esc(tag[3])}" />`;
  return `<link rel="${tag[1]}"${tag[2] ? ` hreflang="${tag[2]}"` : ''} href="${esc(tag[3])}" />`;
};

const PAGES = {
  '/': 'Index',
  '/services': 'Services',
  '/portfolio': 'Portfolio',
  '/contact': 'Contact',
  '/about': 'About',
  '/guides': 'Guides',
};
const CHILDREN = { services: 'Offer', portfolio: 'Case', guides: 'Guide' };
const pageModule = p => PAGES[p] ?? CHILDREN[p.split('/')[1]] ?? 'NotFound';

export async function prerender({ dist, ssr }) {
  const { render, changed, llms, PATHS, LANGS, localize, absolute } = await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href);
  let template = await readFile(path.join(dist, 'index.html'), 'utf8');
  const manifest = JSON.parse(await readFile(path.join(dist, '.vite/manifest.json'), 'utf8'));
  const assets = await readdir(path.join(dist, 'assets'));

  // Стили прямо в странице: первый экран рисуется без ещё одного похода на сервер.
  const link = /<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/;
  const css = template.match(link);
  if (!css) throw new Error('prerender: не нашёл файл стилей');
  const styles = await readFile(path.join(dist, css[1]), 'utf8');
  template = template
    .replace(link, () => `<style>${styles.trim().replace(/<\/style/gi, '<\\/style')}</style>`)
    // Текст и кнопки уже в HTML и работают, поэтому шрифты и картинка первого экрана идут раньше скриптов.
    .replace('<script type="module"', '<script type="module" fetchpriority="low"');

  // Всё, что нужно странице, браузер начинает качать сразу, а не по цепочке.
  const chunks = (key, seen = new Set()) => {
    const m = manifest[key];
    if (!m || seen.has(m.file)) return seen;
    seen.add(m.file);
    (m.imports ?? []).forEach(i => chunks(i, seen));
    return seen;
  };
  const entry = chunks('index.html');
  const preload = (lang, p) =>
    [`src/pages/${pageModule(p)}.tsx`, `src/i18n/${lang}.ts`, `src/content/${lang}/${p.split('/').pop()}.ts`]
      .flatMap(k => [...chunks(k)])
      .filter((f, i, all) => !entry.has(f) && all.indexOf(f) === i)
      .map(f => `<link rel="modulepreload" crossorigin fetchpriority="low" href="/${f}" />`);
  const fonts = lang =>
    ['flex', 'golos'].map(f => {
      const file = assets.find(a => a.startsWith(`${f}-${lang === 'ru' ? 'cyrillic' : 'latin'}`) && a.endsWith('.woff2'));
      if (!file) throw new Error(`prerender: нет шрифта ${f}`);
      return `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${file}" />`;
    });

  const write = async (url, file, p) => {
    const { app, lang, meta, tags, jsonLd } = await render(url);
    if ((app.match(/<h1[\s>]/g) ?? []).length !== 1) throw new Error(`prerender: на ${url} должен быть ровно один h1`);
    await access(path.join(dist, meta.image)).catch(() => {
      throw new Error(`prerender: нет картинки ${meta.image} для ${url}`);
    });
    const head = [
      ...tags.map(printTag),
      ...fonts(lang),
      ...preload(lang, p),
      ...(jsonLd.length
        ? [
            `<script type="application/ld+json">${JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': jsonLd,
            }).replace(/</g, '\\u003c')}</script>`,
          ]
        : []),
    ];
    // Замены функциями: в тексте страниц встречается «$», а в строке замены он значит особое.
    const html = template
      .replace('<html lang="ru">', () => `<html lang="${lang}">`)
      .replace('<!--head-->', () => head.join('\n    '))
      .replace('<!--app-->', () => app);
    const target = path.join(dist, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, html);
  };

  let count = 0;
  for (const lang of LANGS) {
    for (const p of PATHS) {
      const url = localize(lang, p);
      await write(url, url === '/' ? 'index.html' : `${url.slice(1)}.html`, p);
      count++;
    }
    // Cloudflare Pages сам отдаёт ближайшую 404.html с правильным кодом ответа.
    await write(localize(lang, '/404'), localize(lang, '/404.html').slice(1), '/404');
  }

  const urls = PATHS.flatMap(p => {
    const alternates = [...LANGS.map(l => [l, absolute(l, p)]), ['x-default', absolute('ru', p)]]
      .map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href}" />`)
      .join('\n');
    return LANGS.map(l => `  <url>\n    <loc>${absolute(l, p)}</loc>\n    <lastmod>${changed(p)}</lastmod>\n${alternates}\n  </url>`);
  });
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
  );

  await writeFile(path.join(dist, 'llms.txt'), await llms());

  await rm(path.join(dist, '.vite'), { recursive: true, force: true });
  await rm(ssr, { recursive: true, force: true });
  return count;
}
