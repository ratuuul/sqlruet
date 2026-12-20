import { defineConfig } from 'astro/config';
import expressiveCode from 'astro-expressive-code';
import sitemap from '@astrojs/sitemap';

const site = process.env.SITE_URL || 'https://sqlruet.github.io';
const base = process.env.BASE_PATH || '/sqlruet';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  output: 'static',
  integrations: [expressiveCode(), sitemap()],
});
