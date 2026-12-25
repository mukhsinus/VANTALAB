import react from '@vitejs/plugin-react-swc';
import path from 'node:path';
import { build, defineConfig, loadEnv, type Plugin } from 'vite';

const root = __dirname;
const alias = { '@': path.resolve(root, './src') };

/** В разработке заявки принимает та же функция, что и на Cloudflare Pages. */
function contactApi(env: Record<string, string>): Plugin {
  return {
    name: 'contact-api',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const { onRequest } = await server.ssrLoadModule('/functions/api/contact.ts');
        const answer: Response = await onRequest({
          env,
          request: new Request(`http://${req.headers.host}/api/contact`, {
            method: req.method,
            headers: { origin: req.headers.origin ?? '', 'content-type': req.headers['content-type'] ?? '' },
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          }),
        });
        res.statusCode = answer.status;
        answer.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(await answer.text());
      });
    },
  };
}

/** После обычной сборки делает из приложения готовые HTML-страницы, поэтому команда остаётся прежней. */
function prerenderPages(mode: string): Plugin {
  const ssr = path.resolve(root, 'dist-ssr');
  let dist = '';
  return {
    name: 'prerender-pages',
    apply: 'build',
    configResolved(config) {
      dist = path.resolve(root, config.build.outDir);
    },
    async closeBundle() {
      await build({
        configFile: false,
        root,
        mode,
        logLevel: 'warn',
        plugins: [react()],
        resolve: { alias },
        ssr: { noExternal: true },
        build: { ssr: 'src/entry-server.tsx', outDir: ssr, emptyOutDir: true, copyPublicDir: false },
      });
      const { prerender } = await import('./scripts/prerender.mjs');
      const count = await prerender({ dist, ssr });
      console.log(`prerender: ${count} страниц`);
    },
  };
}

export default defineConfig(({ mode }) => ({
  server: { host: '::', port: 8080, hmr: { overlay: false } },
  plugins: [react(), contactApi(loadEnv(mode, root, '')), prerenderPages(mode)],
  resolve: { alias },
  build: {
    manifest: true,
    // Один файл стилей на весь сайт: переходы между страницами не ждут новый CSS.
    cssCodeSplit: false,
    target: 'es2020',
  },
}));
