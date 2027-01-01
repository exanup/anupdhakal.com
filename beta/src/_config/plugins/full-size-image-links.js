// Points each body image link at the largest file the image plugin made for it.
// Runs after the image plugin (priority -1), which is what writes the srcset.

const findImg = node => {
  if (!node || typeof node !== 'object') return null;
  if (node.tag === 'img') return node;
  for (const child of [].concat(node.content || [])) {
    const found = findImg(child);
    if (found) return found;
  }
  return null;
};

const widest = srcset =>
  srcset
    .split(',')
    .map(candidate => candidate.trim().split(/\s+/))
    .sort((a, b) => parseInt(b[1] || 0) - parseInt(a[1] || 0))[0][0];

export const fullSizeImageLinks = eleventyConfig => {
  eleventyConfig.htmlTransformer.addPosthtmlPlugin(
    'html',
    () => tree =>
      tree.walk(node => {
        if (node?.tag === 'a' && node.attrs && 'data-full-image' in node.attrs) {
          const img = findImg(node);
          if (img?.attrs?.srcset) node.attrs.href = widest(img.attrs.srcset);
          else if (img?.attrs?.src) node.attrs.href = img.attrs.src;
          delete node.attrs['data-full-image'];
        }
        return node;
      }),
    {priority: -2}
  );
};
