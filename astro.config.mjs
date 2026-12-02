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
  // fonte embutida como data: é bloqueada pelo CSP (font-src 'self')
  vite: { build: { assetsInlineLimit: file => (file.endsWith('.woff2') ? false : undefined) } },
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
