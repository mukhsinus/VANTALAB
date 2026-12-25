/**
 * Свежие превью проектов: `npm run capture` или `npm run capture -- medicare manaku`.
 *
 * Открывает каждый сайт из src/data/cases.ts с компьютера и с телефона, снимает длинную страницу и кладёт
 * в src/assets/work/<id>/. Затем собирает из превью диск чёрной дыры и перерисовывает заставки первого экрана.
 * Сайт, который не открылся, сохраняет прежние картинки.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { encode, inParallel, openBrowser, openSite, ROOT, save } from './shared.mjs';

const DESK = { width: 1440, height: 900, scale: 1.5, ratio: 2.6, out: 1600, small: 900 };
const PHONE = { width: 390, height: 844, scale: 2, ratio: 3.7, out: 640 };
const TILE = { w: 512, h: 320, columns: 5 };

const only = process.argv.slice(2);
const site = await openSite();
const browser = await openBrowser();
const { CASES, DISC_ORDER } = await site.load('/src/data/cases.ts');
const sizesFile = 'src/assets/work/sizes.json';
const sizes = JSON.parse(await readFile(path.join(ROOT, sizesFile), 'utf8').catch(() => '{}'));
const failed = [];

async function shoot(item, d, mobile) {
  const context = await browser.newContext({
    viewport: { width: d.width, height: d.height },
    deviceScaleFactor: d.scale,
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'ru-RU',
    ...(mobile && {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    }),
  });
  try {
    const page = await context.newPage();
    await page.goto(item.url, { waitUntil: 'load', timeout: 45_000 });
    await page.waitForTimeout(2500);
    // Прокручиваем страницу до конца кадра: ленивые картинки загрузятся, анимации появления отыграют.
    await page.evaluate(async max => {
      for (let y = 0; y < Math.min(max, document.documentElement.scrollHeight); y += 420) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise(r => setTimeout(r, 180));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      await Promise.race([
        Promise.all([...document.images].map(i => i.decode().catch(() => undefined))),
        new Promise(r => setTimeout(r, 4000)),
      ]);
    }, d.width * d.ratio);
    await page.waitForTimeout(1300);
    const full = await page.evaluate(() => document.documentElement.scrollHeight);
    const height = Math.round(Math.max(d.height, Math.min(full, d.width * d.ratio)));
    const cdp = await context.newCDPSession(page);
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: d.width, height, scale: 1 },
    });
    return { png: Buffer.from(data, 'base64'), height };
  } finally {
    await context.close();
  }
}

const canvas = await browser.newPage();
await inParallel(
  CASES.filter(c => !only.length || only.includes(c.id)),
  3,
  async item => {
    try {
      const [desk, phone] = await Promise.all([shoot(item, DESK, false), shoot(item, PHONE, true)]);
      const dir = `src/assets/work/${item.id}`;
      const put = async (name, shot, d, width, quality) => {
        const height = Math.round((shot.height / d.width) * width);
        await save(`${dir}/${name}.webp`, await encode(canvas, shot.png, { width, height, quality }));
        sizes[`${item.id}/${name}`] = [width, height];
      };
      await put('desk', desk, DESK, DESK.out, 0.72);
      await put('desk-s', desk, DESK, DESK.small, 0.66);
      await put('phone', phone, PHONE, PHONE.out, 0.7);
      console.log(`✓ ${item.id}`);
    } catch (e) {
      failed.push(item.id);
      console.log(`✗ ${item.id}: ${e.message.split('\n')[0]}`);
    }
  },
);
await save(sizesFile, `${JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, 1)}\n`);

/** Диск: верх каждой страницы одной плиткой. */
const tiles = await Promise.all(
  DISC_ORDER.map(async id => (await readFile(path.join(ROOT, `src/assets/work/${id}/desk.webp`))).toString('base64')),
);
const atlas = await canvas.evaluate(
  async ({ tiles, TILE }) => {
    const c = new OffscreenCanvas(TILE.w * TILE.columns, TILE.h * Math.ceil(tiles.length / TILE.columns));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    for (const [i, src] of tiles.entries()) {
      const img = await createImageBitmap(await (await fetch(`data:image/webp;base64,${src}`)).blob());
      const h = Math.min(img.height, (img.width * TILE.h) / TILE.w);
      g.drawImage(img, 0, 0, img.width, h, (i % TILE.columns) * TILE.w, Math.floor(i / TILE.columns) * TILE.h, TILE.w, TILE.h);
    }
    const buf = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.8 })).arrayBuffer());
    let s = '';
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(s);
  },
  { tiles, TILE },
);
await save('src/assets/horizon/atlas.webp', Buffer.from(atlas, 'base64'));
console.log('✓ диск');

/** Заставки: тот же кадр, с которого стартует живая сцена. */
await Promise.all(
  [
    ['wide', 2400, 1030, 0.64],
    // Квадрат: телефон берёт середину, планшет в книжной ориентации видит кадр целиком.
    ['tall', 1356, 1356, 0.62],
  ].map(async ([name, width, height, quality]) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${site.url}/scripts/horizon.html?scene=hero&shape=${name}`);
    await page.waitForFunction(() => document.title !== '', null, { timeout: 60_000 });
    if ((await page.title()) !== 'ready') throw new Error('сцена не нарисовалась');
    await page.waitForTimeout(300);
    await save(`src/assets/horizon/poster-${name}.webp`, await encode(canvas, await page.screenshot(), { width, height, quality }));
    await page.close();
  }),
);
console.log('✓ заставки');

await browser.close();
await site.close();
if (failed.length) console.log(`\nНе открылись, оставлены прежние картинки: ${failed.join(', ')}`);
