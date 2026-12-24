import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = path.resolve(process.argv[2] || '/tmp/document');
const postsDir = path.join(root, 'src/content/posts');
const publicDir = path.join(root, 'public/posts');

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function slugFor(rel) {
  const noExt = rel.replace(/\.md$/, '');
  const parts = noExt.split('/');
  if (parts.at(-1) === 'README') parts.pop();
  return parts.join('-').replaceAll('.', '');
}

function parseFrontmatter(text) {
  if (!text.startsWith('---\n')) return { data: null, body: text };
  const end = text.indexOf('\n---\n', 4);
  if (end === -1) return { data: null, body: text };
  const raw = text.slice(4, end);
  const data = {};
  let current = null;
  for (const line of raw.split('\n')) {
    const list = line.match(/^\s+-\s+(.*)$/);
    if (list && current) {
      data[current].push(list[1].trim());
      continue;
    }
    const pair = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!pair) continue;
    current = pair[1];
    const value = pair[2].trim();
    if (value === '') data[current] = [];
    else if (value === 'true' || value === 'false') data[current] = value === 'true';
    else data[current] = value.replace(/^["']|["']$/g, '');
  }
  return { data, body: text.slice(end + 5) };
}

function seriesMeta(rel, cache) {
  const series = rel.split('/')[0];
  if (cache.has(series)) return cache.get(series);
  const readme = path.join(source, series, 'README.md');
  const parsed = parseFrontmatter(readFileSync(readme, 'utf8'));
  cache.set(series, parsed.data || {});
  return cache.get(series);
}

function firstHeading(body) {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : '';
}

function firstParagraph(body) {
  const lines = body.split('\n');
  const buf = [];
  for (const line of lines) {
    if (!line.trim()) {
      if (buf.length) break;
      continue;
    }
    if (line.startsWith('#') || line.startsWith('|') || line.startsWith('```') || line.startsWith('---') || line.startsWith('- ') || line.startsWith('* ')) {
      if (buf.length) break;
      continue;
    }
    buf.push(line.trim());
  }
  return buf.join('').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').slice(0, 140);
}

function stripLeadingHeading(body) {
  return body.replace(/^\s*#\s+.+\n+/, '');
}

function mapOutsideCode(text, fn) {
  const parts = text.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return parts.map((part, index) => (index % 2 === 1 ? part : fn(part))).join('');
}

function escapeTildes(text) {
  return mapOutsideCode(text, (part) => part.replace(/(?<!\\)~/g, '\\~'));
}

function mapOutsideFences(text, fn) {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, index) => (index % 2 === 1 ? part : fn(part))).join('');
}

function convertMath(text) {
  const converted = mapOutsideFences(text, (part) => {
    let next = part.replace(/\$`([^`]+)`\$/g, (_, math) => `$${math}$`);
    next = next.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `\n$$\n${math.trim()}\n$$\n`);
    return next;
  });
  return converted.replace(/```math\n([\s\S]*?)```/g, (_, math) => `$$\n${math.trim()}\n$$`);
}

function rewriteLinks(body, rel) {
  const dir = path.posix.dirname(rel);
  return body.replace(/(!?)\[([^\]]*)\]\(([^)]+)\)/g, (full, bang, label, href) => {
    if (/^(https?:|mailto:|#)/.test(href)) return full;
    const [target, hash] = href.split('#');
    if (!target) return full;
    const resolved = path.posix.normalize(path.posix.join(dir === '.' ? '' : dir, target));
    if (bang && /\.(png|jpe?g|gif|webp|svg)$/i.test(resolved)) {
      const series = resolved.split('/')[0];
      const file = path.posix.basename(resolved);
      return `![${label}](/posts/${series}/${file})`;
    }
    if (resolved.endsWith('.md')) {
      const slug = slugFor(resolved);
      return `[${label}](/posts/${slug}/${hash ? `#${hash}` : ''})`;
    }
    return full;
  });
}

function yamlEscape(value) {
  return JSON.stringify(String(value));
}

rmSync(publicDir, { recursive: true, force: true });
mkdirSync(postsDir, { recursive: true });
for (const name of readdirSync(postsDir)) {
  if (name !== 'moka.md') rmSync(path.join(postsDir, name));
}
mkdirSync(publicDir, { recursive: true });

const files = walk(source)
  .map((full) => path.relative(source, full).split(path.sep).join('/'))
  .filter((rel) => rel.endsWith('.md') && rel !== 'README.md');

const metaCache = new Map();
const written = [];

for (const rel of files) {
  const text = readFileSync(path.join(source, rel), 'utf8');
  const parsed = parseFrontmatter(text);
  const series = seriesMeta(rel, metaCache);
  const listed = rel.endsWith('/README.md') && rel.split('/').length === 2;
  const bodySource = parsed.body;
  const title = parsed.data?.title || firstHeading(bodySource) || slugFor(rel);
  const description = parsed.data?.description || firstParagraph(bodySource) || title;
  const date = parsed.data?.date || series.date || '2026-12-24';
  const tags = (parsed.data?.tags?.length ? parsed.data.tags : series.tags) || ['笔记'];
  let body = stripLeadingHeading(bodySource);
  body = rewriteLinks(body, rel);
  body = convertMath(body);
  body = escapeTildes(body);
  const slug = slugFor(rel);
  const front = [
    '---',
    `title: ${yamlEscape(title)}`,
    `description: ${yamlEscape(description)}`,
    `date: ${date}`,
    'tags:',
    ...tags.map((tag) => `  - ${tag}`),
    'draft: false',
    `listed: ${listed}`,
    '---',
    '',
  ].join('\n');
  writeFileSync(path.join(postsDir, `${slug}.md`), front + body.trim() + '\n');
  written.push(slug);
}

for (const full of walk(source)) {
  if (!/\.png$/i.test(full)) continue;
  const rel = path.relative(source, full).split(path.sep).join('/');
  if (rel.includes('/figures/source/')) continue;
  const series = rel.split('/')[0];
  const destDir = path.join(publicDir, series);
  mkdirSync(destDir, { recursive: true });
  cpSync(full, path.join(destDir, path.basename(full)));
}

console.log(`imported ${written.length} posts`);
