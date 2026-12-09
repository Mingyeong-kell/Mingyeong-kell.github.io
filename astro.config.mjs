// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import * as yaml from 'js-yaml';

// The public URL and base path live in src/data/site.yaml so that everything
// you normally edit is in one place. SITE_URL / BASE_PATH env vars override them
// (useful for preview deployments on Vercel or Netlify).
const site = /** @type {any} */ (yaml.load(readFileSync('./src/data/site.yaml', 'utf8')));
const siteUrl = process.env.SITE_URL || site.url || 'https://example.github.io';
const basePath = process.env.BASE_PATH ?? site.base ?? '/';

export default defineConfig({
  site: siteUrl,
  base: basePath,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', ko: 'ko' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    plugins: [
      {
        // Reload the browser when a YAML data file changes during `npm run dev`.
        name: 'reload-on-data-change',
        configureServer(server) {
          server.watcher.add('src/data');
          server.watcher.on('all', (_event, file) => {
            if (/[\\/]src[\\/]data[\\/].*\.ya?ml$/.test(file)) server.ws.send({ type: 'full-reload' });
          });
        },
      },
    ],
  },
});
