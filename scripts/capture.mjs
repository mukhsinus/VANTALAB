/**
 * Свежие превью проектов: `npm run capture` или `npm run capture -- medicare manaku`.
 *
 * Открывает каждый сайт из src/data/cases.ts с компьютера и с телефона, снимает длинную страницу и кладёт
 * в src/assets/work/<id>/. У проектов с подписью `detail` снимает ещё и экран с главной функцией.
 * Затем собирает из превью диск чёрной дыры и перерисовывает заставки первого экрана.
 * Сайт, который не открылся, сохраняет прежние картинки.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { encode, inParallel, openBrowser, openSite, ROOT, save } from './shared.mjs';

const DESK = { width: 1440, height: 900, scale: 1.5, ratio: 2.6, out: 1600, small: 900, top: 1.1 };
const PHONE = { width: 390, height: 844, scale: 2, ratio: 3.7, out: 640, small: 440 };
const DETAIL = { width: 1280, height: 800, scale: 1.5, out: 1600, small: 900 };
const TILE = { w: 512, h: 320, columns: 5 };

const press = (page, text) =>
  page.evaluate(t => [...document.querySelectorAll('a, button')].find(e => e.textContent.trim() === t)?.click(), text);


/**
 * Что сделать на странице перед снимком. Только выбираем язык, тему, вкладку или кадр карусели:
 * ничего не отправляем и не заказываем.
 *
 * desk, phone — перед длинным снимком страницы; ready — когда она уже прокручена и загружена;
 * detail — открывает экран с главной функцией, view — его размер, если обычный тесен;
 * ratio — где остановиться, если низ страницы показывать не стоит.
 */
const PLAN = {
  medicare: {
    view: { width: 1440, height: 900 },
    detail: async page => {
      await page.getByText('катетер 20G 50 шт, перчатки M 10 упаковок').first().click();
      await page.getByText('Всё в коробку').first().waitFor();
    },
  },
  manaku: {
    detail: page => page.goto(new URL('/product/stol-pismennyy-ueclid-1', page.url()).href, { waitUntil: 'load' }),
  },
  karolina: {
    // Свободное время приходит с сервера чуть позже самой страницы.
    ready: page =>
      page.waitForFunction(
        () => [...document.querySelectorAll('a, button')].filter(e => /^\d\d:\d\d$/.test(e.textContent.trim())).length > 7,
        null,
        { timeout: 20_000 },
      ),
    detail: async page => {
      await page.locator('a, button').filter({ hasText: /^\d\d:\d\d$/ }).first().click();
      await page.waitForURL(/booking/);
    },
  },
  ecolife: {
    // Третий кадр карусели: сам дом. Останавливаем её стилем, иначе она успеет уехать.
    ready: page =>
      page.addStyleTag({ content: '.slider__container { transform: translateX(-200%) !important; transition: none !important; }' }),
    view: { width: 1536, height: 960 },
    detail: async page => {
      await page.goto(new URL('/booking', page.url()).href, { waitUntil: 'load' });
      await page.getByText('Стандарт').first().waitFor();
      await page.evaluate(() => window.scrollTo({ top: 250, behavior: 'instant' }));
    },
  },
  pitstop: {
    desk: page => press(page, 'Dealer Dashboard'),
    detail: page =>
      page.evaluate(() => {
        const title = [...document.querySelectorAll('h2')].find(e => /Service Centers/.test(e.textContent));
        window.scrollTo({ top: title.getBoundingClientRect().top + window.scrollY - 110, behavior: 'instant' });
      }),
  },
  mazzo: {
    // Ниже в демо стоят карточки из шаблона, к постельному белью они не относятся.
    ratio: 1.58,
    ready: async page => {
      for (let i = 0; i < 9; i++) {
        const home = await page.evaluate(() => {
          const img = [...document.images].find(x => x.src.includes('carousel-1.'));
          return Math.abs(img.getBoundingClientRect().x - img.parentElement.parentElement.getBoundingClientRect().x) < 3;
        });
        if (home) return;
        await page.evaluate(() => [...document.querySelectorAll('button, a, span, div')].find(e => e.textContent.trim() === '←')?.click());
        await page.waitForTimeout(900);
      }
    },
  },
  essenza: {
    desk: page => press(page, 'Ру'),
    phone: page => press(page, 'Ру'),
    detail: async page => {
      await page.goto(new URL('/catalog', page.url()).href, { waitUntil: 'load' });
      await press(page, 'Ру');
    },
  },
  luxlight: {
    desk: page => page.evaluate(() => document.querySelector('header button, nav button').click()),
    phone: page => page.evaluate(() => document.querySelector('header button, nav button').click()),
  },
};

const only = process.argv.slice(2);
const site = await openSite();
const browser = await openBrowser();
const { CASES, DISC_ORDER } = await site.load('/src/data/cases.ts');
const sizesFile = 'src/assets/work/sizes.json';
const sizes = JSON.parse(await readFile(path.join(ROOT, sizesFile), 'utf8').catch(() => '{}'));
const failed = [];
/** Адреса, с которых страница не смогла что-то загрузить: без них превью может быть неполным. */
const missing = {};

/** Открывает сайт проекта и отдаёт страницу, когда данные с сервера уже пришли. */
async function visit(item, d, mobile, fn) {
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
    page.on('requestfailed', r => {
      if (/^(document|stylesheet|image|font|script|fetch|xhr)$/.test(r.resourceType()) && !/ABORTED/.test(r.failure()?.errorText))
        (missing[item.id] ??= new Set()).add(new URL(r.url()).host);
    });
    await page.goto(item.url, { waitUntil: 'load', timeout: 45_000 });
    await quiet(page);
    return await fn(page);
  } finally {
    await context.close();
  }
}

/** Тишина в сети, но не дольше шести секунд: у некоторых сайтов она не наступает никогда. */
async function quiet(page) {
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => undefined);
  await page.waitForTimeout(900);
}

const loaded = page =>
  page
    .waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 12_000 })
    .catch(() => undefined);

const shoot = (item, d, mobile) =>
  visit(item, d, mobile, async page => {
    const plan = PLAN[item.id] ?? {};
    const ratio = (!mobile && plan.ratio) || d.ratio;
    await plan[mobile ? 'phone' : 'desk']?.(page);
    // Прокручиваем страницу до конца кадра: ленивые картинки загрузятся, анимации появления отыграют.
    await page.evaluate(async max => {
      for (const i of document.images) i.loading = 'eager';
      for (let y = 0; y < Math.min(max, document.documentElement.scrollHeight); y += 420) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise(r => setTimeout(r, 180));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, d.width * ratio);
    await loaded(page);
    await page.waitForTimeout(1300);
    await plan.ready?.(page);
    const full = await page.evaluate(() => document.documentElement.scrollHeight);
    const height = Math.round(Math.max(d.height, Math.min(full, d.width * ratio)));
    const cdp = await page.context().newCDPSession(page);
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: d.width, height, scale: 1 },
    });
    return { png: Buffer.from(data, 'base64'), height };
  });

const shootDetail = item =>
  visit(item, { ...DETAIL, ...PLAN[item.id].view }, false, async page => {
    await PLAN[item.id].detail(page);
    await quiet(page);
    await loaded(page);
    // Уводим фокус и мышь: на снимке не должно быть случайной подсветки.
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(2, 2);
    await page.waitForTimeout(700);
    return { png: await page.screenshot(), height: DETAIL.height };
  });

const canvas = await browser.newPage();
await inParallel(
  CASES.filter(c => !only.length || only.includes(c.id)),
  3,
  async item => {
    try {
      const [desk, phone, detail] = await Promise.all([
        shoot(item, DESK, false),
        shoot(item, PHONE, true),
        item.detail && shootDetail(item),
      ]);
      const dir = `src/assets/work/${item.id}`;
      const put = async (name, shot, d, width, quality, limit = Infinity) => {
        const ratio = Math.min(limit, shot.height / d.width);
        const height = Math.round(ratio * width);
        const w = d.width * d.scale;
        const crop = { x: 0, y: 0, w, h: Math.round(ratio * w) };
        await save(`${dir}/${name}.webp`, await encode(canvas, shot.png, { width, height, crop, quality }));
        sizes[`${item.id}/${name}`] = [width, height];
      };
      await put('desk', desk, DESK, DESK.out, 0.72);
      await put('desk-s', desk, DESK, DESK.small, 0.66);
      // В ленте на телефоне виден только верх страницы: незачем качать её целиком.
      await put('desk-t', desk, DESK, DESK.small, 0.7, DESK.top);
      await put('phone', phone, PHONE, PHONE.out, 0.7);
      await put('phone-s', phone, PHONE, PHONE.small, 0.68);
      if (detail) {
        await put('detail', detail, DETAIL, DETAIL.out, 0.74);
        await put('detail-s', detail, DETAIL, DETAIL.small, 0.7);
      }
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
for (const [id, hosts] of Object.entries(missing)) console.log(`${id}: не загрузилось с ${[...hosts].join(', ')}`);
if (failed.length) console.log(`\nНе открылись, оставлены прежние картинки: ${failed.join(', ')}`);
