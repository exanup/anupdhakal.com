// Adds a table of contents before the first heading, built from h2–h6 headings with ids.
const headings = /<h([2-6])\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
const text = html => html.replace(/<[^>]+>/g, '').trim();

// Headings inside a quote, list, table or collapsed section are not part of the page outline.
const containers = /<(\/?)(blockquote|ul|ol|dl|table|details|figure)\b[^>]*>/g;
const topLevelOnly = (html, matches) => {
  const marks = [...html.matchAll(containers)].map(m => ({index: m.index, step: m[1] ? -1 : 1}));
  return matches.filter(match => {
    const depth = marks.filter(mark => mark.index < match.index).reduce((sum, mark) => sum + mark.step, 0);
    return depth <= 0;
  });
};

export const withToc = content => {
  const html = String(content);
  const matches = topLevelOnly(html, [...html.matchAll(headings)]);
  if (!matches.length) return content;

  // A skipped level (h2 then h4) counts as one step down, so the list never splits in two.
  let previous = 0;
  const items = matches.map(m => {
    const level = previous ? Math.min(Number(m[1]), previous + 1) : Number(m[1]);
    previous = level;
    return {level, id: m[2], text: text(m[3])};
  });

  let list = '';
  const open = [];
  for (const item of items) {
    while (open.length > 1 && open.at(-1) > item.level) {
      list += '</li></ol>';
      open.pop();
    }
    if (open.length && open.at(-1) >= item.level) {
      list += '</li>';
      // a first heading deeper than this one must not hold the list at its level
      open[open.length - 1] = item.level;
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
