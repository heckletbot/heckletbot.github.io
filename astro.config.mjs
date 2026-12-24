import { defineConfig } from 'astro/config';
import { chapters } from './src/data/series.mjs';
import { rehypeChapters } from './scripts/rehype-chapters.mjs';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

function remarkMermaid() {
  return (tree) => {
    const walk = (node) => {
      if (!node?.children) return;
      for (const child of node.children) {
        if (child.type === 'code' && child.lang === 'mermaid') {
          const escaped = child.value
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;');
          child.type = 'html';
          child.value = `<pre class="mermaid">${escaped}</pre>`;
          delete child.lang;
          delete child.meta;
        } else {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}

export default defineConfig({
  site: 'https://heckletbot.github.io',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) =>
        !chapters.has(new URL(page).pathname.split('/')[2]) &&
        !page.includes('/404') && !page.includes('/about') && !page.includes('/resume'),
    }),
  ],
  markdown: {
    remarkPlugins: [[remarkMath, { singleDollarTextMath: true }], remarkMermaid],
    rehypePlugins: [rehypeKatex, rehypeChapters],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
    },
  },
  redirects: {
    '/2024/11/13/moka': '/posts/moka/',
    '/archives': '/archive/',
    '/archives/2024': '/archive/',
    '/archives/2024/11': '/archive/',
    '/categories': '/archive/',
    '/categories/博客': '/archive/',
    '/links': '/',
    '/tags': '/archive/',
  },
});
