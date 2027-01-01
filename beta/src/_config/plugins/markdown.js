import markdownItClass from '@toycode/markdown-it-class';
import markdownIt from 'markdown-it';
import markdownitAbbr from 'markdown-it-abbr';
import markdownItAnchor from 'markdown-it-anchor';
import markdownItAttrs from 'markdown-it-attrs';
import markdownItFootnote from 'markdown-it-footnote';
import markdownItLinkAttributes from 'markdown-it-link-attributes';
import markdownitMark from 'markdown-it-mark';
import {slugifyString} from '../filters/slugify.js';

// Body images show at up to 1024px wide (2048 on sharp screens). 'auto' keeps the original width.
// Screenshots (PNG) stay PNG so text stays sharp. Photos get AVIF, WebP and JPEG.
// PNGs are cut to 256 colours (see eleventy.config.js). For a photo saved as PNG, override it:
// ![alt](photo.png){eleventy:formats="avif,webp,jpeg"}
// Drawings (SVG) and animations (GIF) keep their own format and size.
const keepsOwnSize = src => /\.(svg|gif)([?#].*)?$/i.test(src);
const bodyImage = {
  widths: src => (keepsOwnSize(src) ? 'auto' : '480,768,1024,1536,2048,auto'),
  sizes: '(min-width: 70rem) 1024px, 88vw',
  formats: src => {
    if (/\.svg([?#].*)?$/i.test(src)) return 'svg';
    if (/\.gif([?#].*)?$/i.test(src)) return 'webp,gif';
    return /\.png([?#].*)?$/i.test(src) ? 'png' : 'avif,webp,jpeg';
  }
};

// Words in curly braces at the end of a line, like "replace {username}", are text, not attributes.
// Attributes start with . or # or hold an = sign: {.wide} {#my-id} {loading="eager"}
const plainBraces = /\{(?![.#])([^{}=]*)\}/g;
const braceMark = '\uE000';
const eachText = (state, change) => {
  state.tokens.forEach(token => {
    (token.children || []).forEach(child => {
      if (child.type === 'text') child.content = change(child.content);
    });
  });
};

export const markdownLib = markdownIt({
  html: true,
  breaks: false,
  linkify: true,
  typographer: true
})
  .use(markdownItAttrs)
  .use(md => {
    // markdown-it-attrs would swallow plain text in braces, so hide it from that plugin and put it back after.
    md.core.ruler.before('curly_attributes', 'protect_plain_braces', state => {
      eachText(state, content => content.replace(plainBraces, `${braceMark}$1}`));
    });
    md.core.ruler.after('curly_attributes', 'restore_plain_braces', state => {
      eachText(state, content => content.replaceAll(braceMark, '{'));
    });
  })
  .use(markdownItAnchor, {
    slugify: slugifyString,
    tabIndex: false,
    permalink: markdownItAnchor.permalink.headerLink({
      class: 'heading-anchor'
    })
  })
  .use(markdownItClass, {})
  .use(markdownItLinkAttributes, [
    {
      // match external links
      matcher(href) {
        return href.match(/^https?:\/\//);
      },
      attrs: {
        rel: 'noopener'
      }
    }
  ])
  .use(markdownItFootnote)
  .use(markdownitMark)
  .use(markdownitAbbr)
  .use(md => {
    // A paragraph holding only an image would wrap the figure in a <p>, which is invalid.
    // Pushed last, so it runs after markdown-it-attrs has removed a trailing {…} block.
    md.core.ruler.push('unwrap_lone_images', state => {
      state.tokens.forEach((token, i, all) => {
        const loneImage = token.type === 'inline' && token.children.length === 1 && token.children[0].type === 'image';
        if (loneImage && all[i - 1]?.type === 'paragraph_open') {
          // a class or id written on the line below the image belongs to the figure
          token.children[0].meta = {...token.children[0].meta, alone: true, figureAttrs: all[i - 1].attrs || []};
          all[i - 1].hidden = true;
          all[i + 1].hidden = true;
        }
      });
    });

    // An image alone in its paragraph becomes a figure. The caption is the title, or else the alt text.
    // The link opens the full-size file; fullSizeImageLinks fills in its final address.
    // An image inside text, a heading or a link stays a plain <img>.
    md.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const escape = md.utils.escapeHtml;
      const src = token.attrGet('src');
      const alt = self.renderInlineAsText(token.children || [], options, env);
      const caption = token.attrGet('title') || alt;

      const attributes = (token.attrs || []).filter(([key]) => !['src', 'alt', 'title'].includes(key));
      const has = name => attributes.some(([key]) => key === name);
      if (!has('eleventy:widths')) attributes.push(['eleventy:widths', bodyImage.widths(src)]);
      if (!has('eleventy:formats')) attributes.push(['eleventy:formats', bodyImage.formats(src)]);
      if (!has('sizes')) attributes.push(['sizes', `auto, ${bodyImage.sizes}`]);

      const attributesString = attributes.map(([key, value]) => `${key}="${escape(value)}"`).join(' ');
      const imgTag = `<img src="${escape(src)}" alt="${escape(alt)}" data-placeholder ${attributesString}>`;
      if (!token.meta?.alone) return imgTag;

      // When the caption repeats the alt text, a screen reader gets it once, from the image.
      const repeated = caption === alt ? ' aria-hidden="true"' : '';
      const link = `<a href="${escape(src)}" target="_blank" rel="noopener" data-full-image>${imgTag}</a>`;
      const figcaption = caption ? `<figcaption${repeated}>${escape(caption)}</figcaption>` : '';
      const figureAttrs = (token.meta.figureAttrs || []).map(([key, value]) => ` ${key}="${escape(value)}"`).join('');
      return `<figure${figureAttrs}>${link}${figcaption}</figure>`;
    };
  });
