import markdownItClass from '@toycode/markdown-it-class';
import markdownIt from 'markdown-it';
import markdownitAbbr from 'markdown-it-abbr';
import markdownItAnchor from 'markdown-it-anchor';
import markdownItAttrs from 'markdown-it-attrs';
import {full as markdownItEmoji} from 'markdown-it-emoji';
import markdownItFootnote from 'markdown-it-footnote';
import markdownItLinkAttributes from 'markdown-it-link-attributes';
import markdownitMark from 'markdown-it-mark';
import {slugifyString} from '../filters/slugify.js';

// Body images show at up to 1024px wide (2048 on sharp screens). 'auto' keeps the original width.
// Screenshots (PNG) stay PNG so text stays sharp. Photos get AVIF, WebP and JPEG.
// PNGs are cut to 256 colours (see eleventy.config.js). For a photo saved as PNG, override it:
// ![alt](photo.png){eleventy:formats="avif,webp,jpeg"}
const bodyImage = {
  widths: '480,768,1024,1536,2048,auto',
  sizes: '(min-width: 70rem) 1024px, 88vw',
  formats: src => (/\.png$/i.test(src) ? 'png' : 'avif,webp,jpeg')
};

export const markdownLib = markdownIt({
  html: true,
  breaks: false,
  linkify: true,
  typographer: true
})
  .disable('code')
  .use(markdownItAttrs)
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
  .use(markdownItEmoji)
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
          token.children[0].meta = {...token.children[0].meta, alone: true};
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
      if (!has('eleventy:widths')) attributes.push(['eleventy:widths', bodyImage.widths]);
      if (!has('eleventy:formats')) attributes.push(['eleventy:formats', bodyImage.formats(src)]);
      if (!has('sizes')) attributes.push(['sizes', `auto, ${bodyImage.sizes}`]);

      const attributesString = attributes.map(([key, value]) => `${key}="${escape(value)}"`).join(' ');
      const imgTag = `<img src="${escape(src)}" alt="${escape(alt)}" data-placeholder ${attributesString}>`;
      if (!token.meta?.alone) return imgTag;

      const link = `<a href="${escape(src)}" target="_blank" rel="noopener" data-full-image>${imgTag}</a>`;
      const figcaption = caption ? `<figcaption>${escape(caption)}</figcaption>` : '';
      return `<figure>${link}${figcaption}</figure>`;
    };
  });
