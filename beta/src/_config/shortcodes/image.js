import Image from '@11ty/eleventy-img';
import path from 'node:path';
import {escapeHtml} from '../filters/escape-html.js';
import {placeholderStyle} from '../plugins/image-placeholders.js';

const stringifyAttributes = attributeMap => {
  return Object.entries(attributeMap)
    .map(([attribute, value]) => {
      if (typeof value === 'undefined') return '';
      return `${attribute}="${escapeHtml(value)}"`;
    })
    .join(' ');
};

const errorSrcRequired = shortcodeName => {
  throw new Error(`src parameter is required for {% ${shortcodeName} %} shortcode`);
};

// Handles image processing
const processImage = async options => {
  let {
    src,
    alt = '',
    caption = '',
    loading = 'lazy',
    containerClass,
    imageClass,
    fetchpriority,
    // Shown at up to 1024px wide, so 2048 covers sharp screens.
    widths = [480, 768, 1024, 1536, 2048],
    sizes,
    formats = ['avif', 'webp', 'jpeg']
  } = options;

  // Set sizes based on loading (if not provided)
  if (sizes == null) {
    sizes = '(min-width: 70rem) 1024px, 88vw';
  }
  if (loading === 'lazy' && !sizes.startsWith('auto')) {
    sizes = `auto, ${sizes}`;
  }

  // Prepend "./src" if not present
  if (!src.startsWith('./src')) {
    src = `./src${src}`;
  }

  const metadata = await Image(src, {
    widths: [...widths],
    formats: [...formats],
    sharpOptions: {animated: true},
    urlPath: '/assets/images/',
    outputDir: './dist/assets/images/',
    filenameFormat: (id, src, width, format, options) => {
      const extension = path.extname(src);
      const name = path.basename(src, extension);
      // the id keeps two photos with the same file name in different folders apart
      return `${name}-${id}-${width}w.${format}`;
    }
  });

  // fallback when jpeg was filtered out (e.g. animated sources)
  const lowsrcFormat = metadata.jpeg || Object.values(metadata).pop();
  const largest = lowsrcFormat[lowsrcFormat.length - 1];
  // The plain src is only read by old browsers and simple crawlers, so it names a mid-size file.
  // width and height stay those of the largest file: they give the shape and the natural size.
  const lowsrc = lowsrcFormat.findLast(entry => entry.width <= 1024) || lowsrcFormat[0];

  const imageSources = Object.values(metadata)
    .map(imageFormat => {
      return `  <source type="${imageFormat[0].sourceType}" srcset="${imageFormat
        .map(entry => entry.srcset)
        .join(', ')}" sizes="${sizes}">`;
    })
    .join('\n');

  const style = (await placeholderStyle(src)) || undefined;

  const imageAttributes = stringifyAttributes({
    'src': lowsrc.url,
    'width': largest.width,
    'height': largest.height,
    alt,
    loading,
    'decoding': loading === 'eager' ? 'sync' : 'async',
    ...(fetchpriority && {fetchpriority}),
    ...(imageClass && {class: imageClass}),
    style,
    'eleventy:ignore': ''
  });

  const pictureElement = `<picture> ${imageSources}<img ${imageAttributes}></picture>`;

  return caption
    ? `<figure slot="image"${containerClass ? ` class="${escapeHtml(containerClass)}"` : ''}>${pictureElement}<figcaption>${caption}</figcaption></figure>`
    : `<picture slot="image"${containerClass ? ` class="${escapeHtml(containerClass)}"` : ''}>${imageSources}<img ${imageAttributes}></picture>`;
};

// Positional parameters (legacy)
export const imagePositionalShortcode = async (
  src,
  alt,
  caption,
  loading,
  containerClass,
  imageClass,
  widths,
  sizes,
  formats
) => {
  if (!src) {
    errorSrcRequired('image');
  }
  return processImage({
    src,
    alt,
    caption,
    loading,
    containerClass,
    imageClass,
    widths,
    sizes,
    formats
  });
};

// Named parameters
export const imageKeysShortcode = async (options = {}) => {
  if (!options.src) {
    errorSrcRequired('imageKeys');
  }
  return processImage(options);
};
