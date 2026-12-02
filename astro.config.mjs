import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeExternalLinks from 'rehype-external-links';

export default defineConfig({
  site: 'https://eduardoborges.dev',
  output: 'static',
  i18n: {
    defaultLocale: 'pt-br',
    locales: ['pt-br', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  compressHTML: true,
  // css inline tira uma ida e volta do caminho crítico (FCP no mobile)
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      theme: 'css-variables',
    },
    rehypePlugins: [
      [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
    ],
  },
});
