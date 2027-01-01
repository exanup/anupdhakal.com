// Shows a tiny blurred copy of each image while the real one loads.
// The copy is 64px wide and sits inside the page, so it needs no extra download.

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const cache = new Map();

const build = async file => {
  const image = sharp(file);
  // An image with see-through parts would let the placeholder show behind it forever.
  if (!(await image.stats()).isOpaque) return '';

  const {data, info} = await image.rotate().resize({width: 64}).webp({quality: 40}).toBuffer({resolveWithObject: true});
  const {width, height} = info;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">` +
    `<filter id="b" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur stdDeviation="0.7" edgeMode="duplicate"/></filter>` +
    `<image filter="url(#b)" width="${width}" height="${height}" preserveAspectRatio="none" ` +
    `href="data:image/webp;base64,${data.toString('base64')}"/></svg>`;
  const uri = encodeURIComponent(svg).replace(/['()]/g, c => `%${c.charCodeAt(0).toString(16)}`);
  return `background:url(data:image/svg+xml,${uri}) center/cover no-repeat`;
};

// Returns a style value, or '' when the file can't be read or isn't a plain raster image.
export const placeholderStyle = file => {
  if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) return Promise.resolve('');
  // keyed by the file's time too, so a replaced image gets a new placeholder while `npm start` runs
  let key = file;
  try {
    key = `${file}:${fs.statSync(file).mtimeMs}`;
  } catch {
    return Promise.resolve('');
  }
  if (!cache.has(key)) cache.set(key, build(file).catch(() => ''));
  return cache.get(key);
};

// Body images. Runs before the image plugin (priority -1), while src still names the source file.
export const imagePlaceholders = eleventyConfig => {
  eleventyConfig.htmlTransformer.addPosthtmlPlugin(
    'html',
    context => async tree => {
      const images = [];
      tree.walk(node => {
        if (node?.tag === 'img' && node.attrs && 'data-placeholder' in node.attrs) images.push(node);
        return node;
      });
      await Promise.all(
        images.map(async node => {
          delete node.attrs['data-placeholder'];
          // feeds: readers drop inline styles, so the placeholder would only add weight
          if (context.baseHref) return;
          let src = (node.attrs.src || '').replace(/[?#].*$/, '');
          try {
            src = decodeURI(src);
          } catch {
            return;
          }
          if (/^([a-z]+:)?\/\//i.test(src) || src.startsWith('data:')) return;
          const file = src.startsWith('/')
            ? path.join(eleventyConfig.directories.input, src)
            : path.join(path.dirname(context.page.inputPath), src);
          const style = await placeholderStyle(file);
          if (style) node.attrs.style = [node.attrs.style, style].filter(Boolean).join(';');
        })
      );
      return tree;
    },
    {priority: 0}
  );
};
