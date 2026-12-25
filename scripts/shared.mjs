/** Общее для служебных скриптов: данные сайта, браузер, сохранение картинок в WebP и JPEG. */
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Сервер разработки: отдаёт исходники сайта, чтобы не дублировать данные и шейдер. */
export async function openSite() {
  const vite = await createServer({ root: ROOT, logLevel: 'error', server: { port: 5290, host: '127.0.0.1' } });
  await vite.listen();
  const url = `http://127.0.0.1:${vite.httpServer.address().port}`;
  return { url, load: file => vite.ssrLoadModule(file), close: () => vite.close() };
}

export async function openBrowser() {
  let playwright;
  try {
    playwright = createRequire(import.meta.url)('playwright');
  } catch {
    throw new Error('Нужен Playwright: npm i -D playwright && npx playwright install chromium');
  }
  return playwright.chromium.launch({
    args: [
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      // Без этого крупные картинки могут не успеть раскодироваться и остаются на снимке белыми.
      '--disable-checker-imaging',
    ],
  });
}

/** Рисует PNG в нужном размере средствами браузера, поэтому не нужны библиотеки для картинок. */
export async function encode(page, png, { width, height, crop, type = 'image/webp', quality = 0.72 }) {
  const data = await page.evaluate(
    async ({ src, width, height, crop, type, quality }) => {
      const img = await createImageBitmap(await (await fetch(src)).blob());
      const c = crop ?? { x: 0, y: 0, w: img.width, h: img.height };
      let w = c.w;
      let h = c.h;
      let from = new OffscreenCanvas(w, h);
      from.getContext('2d').drawImage(img, c.x, c.y, c.w, c.h, 0, 0, w, h);
      // Уменьшаем в два приёма: так мелкий текст на скриншотах остаётся читаемым.
      while (w / 2 > width) {
        const half = new OffscreenCanvas(Math.round(w / 2), Math.round(h / 2));
        const g = half.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(from, 0, 0, half.width, half.height);
        from = half;
        w = half.width;
        h = half.height;
      }
      const out = new OffscreenCanvas(width, height);
      const g = out.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(from, 0, 0, width, height);
      const buf = new Uint8Array(await (await out.convertToBlob({ type, quality })).arrayBuffer());
      let s = '';
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(s);
    },
    { src: `data:image/png;base64,${png.toString('base64')}`, width, height, crop, type, quality },
  );
  return Buffer.from(data, 'base64');
}

export async function save(file, data) {
  const target = path.join(ROOT, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}

/** Несколько задач сразу, но не все: браузеру и сети нужен воздух. */
export async function inParallel(items, limit, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: limit }, async () => {
    while (queue.length) await fn(queue.shift());
  }));
}
