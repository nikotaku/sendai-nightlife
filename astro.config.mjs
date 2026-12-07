// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 本番のURL。独自ドメインを付けたら Vercel の環境変数 SITE_URL に入れる。
// 無ければ Vercel の本番URL、手元では localhost。
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4321');

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [sitemap()],
});
