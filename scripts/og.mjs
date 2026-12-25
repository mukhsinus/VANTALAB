/**
 * Картинки для превью ссылок (Telegram, WhatsApp, соцсети) и значки сайта: `npm run og`.
 * Запускайте после `npm run capture` или когда поменяли заголовок, проекты или знак.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { encode, inParallel, openBrowser, openSite, ROOT, save } from './shared.mjs';

const site = await openSite();
const browser = await openBrowser();
const { CASES } = await site.load('/src/data/cases.ts');
const { duration } = await site.load('/src/i18n/format.ts');
const { loadDict, LANGS } = await site.load('/src/i18n/index.tsx');
const { Mark } = await site.load('/src/components/site/Logo.tsx');
const ru = await loadDict('ru');

const data = async (file, type) => `data:${type};base64,${(await readFile(path.join(ROOT, file))).toString('base64')}`;
const font = async (family, file, range) =>
  `@font-face{font-family:${family};src:url(${await data(`src/assets/fonts/${file}`, 'font/woff2')});font-weight:300 900;font-stretch:25% 151%;unicode-range:${range}}`;
const CYR = 'U+0401,U+040E,U+0410-044F,U+0451,U+045E,U+0490-04FF';
const LAT = 'U+0000-00FF,U+02BB-02BC,U+2009,U+2013-2014,U+2018-201E,U+2026';
const fonts = (
  await Promise.all([
    font('Flex', 'flex-cyrillic.woff2', CYR),
    font('Flex', 'flex-latin.woff2', LAT),
    font('Golos', 'golos-cyrillic.woff2', CYR),
    font('Golos', 'golos-latin.woff2', LAT),
  ])
).join('');
const mark = renderToStaticMarkup(createElement(Mark, {}));
const poster = await data('src/assets/horizon/poster-wide.webp', 'image/webp');

const frame = (css, body) => `<!doctype html><meta charset="utf-8"><style>${fonts}
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;overflow:hidden;background:#000;color:#f2f3f5;font-family:Golos;position:relative}
  h1{font:560 88px/.99 Flex;font-stretch:151%;letter-spacing:-.048em}
  .brand{display:flex;align-items:center;gap:16px;font:640 30px Flex;font-stretch:140%;letter-spacing:-.02em}
  .brand svg{width:54px}
  ${css}</style>${body}`;
const brand = `<div class="brand">${mark}<span>VANTA LAB</span></div>`;

const home = t =>
  frame(
    `.sky{position:absolute;height:700px;left:-176px;top:-79px}
     .text{position:absolute;inset:56px 60px;display:flex;flex-direction:column;justify-content:space-between}`,
    `<img class="sky" src="${poster}"><div class="text">${brand}<h1>${t.hero.title.join('<br>')}</h1></div>`,
  );

const project = async c =>
  frame(
    `body{background:radial-gradient(70% 90% at 78% 62%, color-mix(in srgb, ${c.tint} 58%, #000), #000)}
     .text{position:absolute;inset:56px 60px;display:flex;flex-direction:column;justify-content:space-between}
     h1{font-size:${c.name.length > 14 ? 64 : 84}px;max-width:560px}
     p{font-size:29px;margin-top:22px;color:rgb(242 243 245/.82)}
     .shot{position:absolute;left:600px;top:150px;width:900px;border-radius:18px;box-shadow:0 0 0 1px rgb(255 255 255/.16),0 40px 90px rgb(0 0 0/.6);transform:rotate(-7deg);transform-origin:0 0}`,
    `<img class="shot" src="${await data(`src/assets/work/${c.id}/desk.webp`, 'image/webp')}">
     <div class="text">${brand}<div><h1>${c.name}</h1><p>${ru.kinds[c.kind]}, ${duration(ru, c.term)}</p></div></div>`,
  );

const canvas = await browser.newPage();
async function draw(html, file, { width = 1200, height = 630, type = 'image/jpeg', quality = 0.84, scale = 2, transparent = false } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(80);
  const png = await page.screenshot({ omitBackground: transparent });
  await page.close();
  await save(file, type === 'image/png' ? png : await encode(canvas, png, { width, height, type, quality }));
}

const jobs = [];
for (const lang of LANGS) {
  const t = await loadDict(lang);
  jobs.push(() => draw(home(t), `public/og/${lang}.jpg`));
}
for (const c of CASES) jobs.push(async () => draw(await project(c), `public/og/${c.id}.jpg`));

/** Значок: белый знак на чёрном, чтобы читался на любой вкладке. */
const icon = (size, radius, pad) =>
  `<!doctype html><style>body{margin:0}div{width:${size}px;height:${size}px;display:grid;place-items:center;background:#000;border-radius:${radius}px;color:#fff}svg{width:${pad}%}</style><div>${mark}</div>`;
const png = { type: 'image/png', scale: 1, transparent: true };
jobs.push(
  () => draw(icon(96, 22, 82), 'public/favicon.png', { ...png, width: 96, height: 96 }),
  () => draw(icon(180, 0, 64), 'public/apple-touch-icon.png', { ...png, width: 180, height: 180 }),
  () => draw(icon(512, 0, 64), 'public/icon-512.png', { ...png, width: 512, height: 512 }),
  () =>
    save(
      'public/favicon.svg',
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" rx="146"/><g fill="#fff" transform="translate(-10 -48) scale(1.34)">${mark
        .replace(/^<svg[^>]*>/, '')
        .replace('</svg>', '')}</g></svg>\n`,
    ),
);
await inParallel(jobs, 4, job => job());

await browser.close();
await site.close();
console.log(`✓ ${jobs.length} картинок`);
