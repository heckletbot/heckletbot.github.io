const root = document.documentElement;
const layout = document.querySelector('#layout');
const label = document.querySelector('#layoutLabel');
const search = document.querySelector('#search');
const bar = document.querySelector('#searchbar');
const input = document.querySelector('#query');
const total = document.querySelector('#total');
const empty = document.querySelector('#empty');
const topics = document.querySelectorAll('#topics a');
const groups = document.querySelectorAll('#feed .group');
const rows = Array.from(document.querySelectorAll('#feed li'), (row) => {
  const tags = JSON.parse(row.dataset.tags);
  const text = [
    row.querySelector('time')?.dateTime,
    row.querySelector('h2')?.textContent,
    row.querySelector('p')?.textContent,
    ...tags,
  ]
    .join(' ')
    .toLowerCase();
  return { row, tags, text };
});
let selected = '';

function setLayout(compact) {
  root.dataset.layout = compact ? 'compact' : 'journal';
  label.textContent = compact ? '杂志' : '精简';
  layout.setAttribute('aria-label', '切换至' + label.textContent + '版');
}

function filter() {
  const terms = input.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  for (const { row, tags, text } of rows) {
    row.hidden =
      Boolean(selected && !tags.includes(selected)) || !terms.every((term) => text.includes(term));
    if (!row.hidden) count++;
  }
  for (const group of groups) group.hidden = !group.querySelector('li:not([hidden])');
  for (const topic of topics) {
    if (topic.dataset.topic === selected) topic.setAttribute('aria-current', 'true');
    else topic.removeAttribute('aria-current');
  }
  total.textContent = count + ' 篇';
  empty.hidden = count > 0 || rows.length === 0;
}

function showSearch(open) {
  bar.hidden = !open;
  search.setAttribute('aria-expanded', String(open));
  if (open) input.focus();
  else {
    input.value = '';
    filter();
    search.focus();
  }
}

for (const topic of topics) {
  topic.addEventListener('click', (event) => {
    // Modified clicks still open the static tag page.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selected = topic.dataset.topic;
    filter();
  });
}
input.addEventListener('input', filter);
search.addEventListener('click', () => showSearch(bar.hidden));
document.querySelector('#close').addEventListener('click', () => showSearch(false));
document.querySelector('#reset').addEventListener('click', () => {
  selected = '';
  showSearch(false);
  topics[0].focus();
});
document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    event.target !== input &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();
    showSearch(true);
  }
  if (event.key === 'Escape' && !bar.hidden) {
    event.preventDefault();
    showSearch(false);
  }
});

let compact = false;
try {
  compact = localStorage.getItem('journal-layout') === 'compact';
} catch {}
setLayout(compact);
layout.addEventListener('click', () => {
  setLayout(root.dataset.layout !== 'compact');
  try {
    localStorage.setItem('journal-layout', root.dataset.layout);
  } catch {}
});
layout.hidden = search.hidden = false;
document
  .querySelector('#theme-toggle')
  .setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
