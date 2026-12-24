import { basename } from 'node:path';
import { rehypeHeadingIds } from '@astrojs/markdown-remark';
import { chapters } from '../src/data/series.mjs';

// Give each chapter its own heading namespace. Keep the original Astro slugs
// after the prefix so bookmarks to individual subheadings can still resolve.
export function rehypeChapters() {
  const assignIds = rehypeHeadingIds();
  return (tree, file) => {
    const slug = basename(file.path, '.md');
    const chapter = chapters.get(slug);
    const page = chapter?.parent ?? slug;
    if (chapter) assignIds(tree, file);

    function visit(node) {
      if (node.type === 'element') {
        const props = node.properties;
        if (chapter && /^h[1-6]$/.test(node.tagName)) {
          node.tagName = 'h' + Math.min(6, Number(node.tagName[1]) + 1);
          props.id = chapter.id + '--' + props.id;
        }
        if (node.tagName === 'a' && typeof props.href === 'string') {
          const match = props.href.match(/^\/posts\/([^/#]+)\/?(?:#(.+))?$/);
          const target = match && chapters.get(match[1]);
          if (target) {
            const prefix = page === target.parent ? '' : '/posts/' + target.parent + '/';
            props.href = prefix + '#' + target.id + (match[2] ? '--' + match[2] : '');
          } else if (chapter && props.href.startsWith('#')) {
            props.href = '#' + chapter.id + '--' + props.href.slice(1);
          } else if (chapter && match?.[1] === page) {
            props.href = '#' + (match[2] || 'content');
          }
        }
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}
