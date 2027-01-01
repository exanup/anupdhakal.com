// Adds a table of contents before the first heading, built from h2–h6 headings with ids.
const headings = /<h([2-6])\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
const text = html => html.replace(/<[^>]+>/g, '').trim();

export const withToc = html => {
  const matches = [...String(html).matchAll(headings)];
  if (!matches.length) return html;
  const items = matches.map(m => ({level: Number(m[1]), id: m[2], text: text(m[3])}));

  let list = '';
  const open = [];
  for (const item of items) {
    while (open.length && open.at(-1) > item.level) {
      list += '</li></ol>';
      open.pop();
    }
    if (open.at(-1) === item.level) {
      list += '</li>';
    } else {
      list += '<ol>';
      open.push(item.level);
    }
    list += `<li><a href="#${item.id}">${item.text}</a>`;
  }
  list += '</li></ol>'.repeat(open.length);

  const nav = `<nav class="table-of-contents" aria-label="Table of contents">${list}</nav>\n`;
  const first = matches[0].index;
  return html.slice(0, first) + nav + html.slice(first);
};
