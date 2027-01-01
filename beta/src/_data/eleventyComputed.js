import Image from '@11ty/eleventy-img';
import path from 'node:path';

// Makes the 1200x630 picture that link previews show, cropped from a photo in src.
const makeShareImage = async src => {
  const metadata = await Image(`./src${src}`, {
    widths: [1200],
    formats: ['jpeg'],
    urlPath: '/assets/share/',
    outputDir: './dist/assets/share/',
    filenameFormat: (id, file) => `${path.basename(file, path.extname(file))}-${id}.jpeg`,
    transform: sharp => sharp.resize({width: 1200, height: 630, fit: 'cover'})
  });
  return metadata.jpeg[0].url;
};

export default {
  // A page with its own photo (the `image` front matter) shares that. Others share the default.
  shareImage: async data => {
    if (!data.meta) return {};
    // an unpublished draft gets no page, so its photo must not be published either
    if (data.draft && !process.env.BUILD_DRAFTS) return {};
    // the post layout takes '/posts/…' and './src/posts/…', so both work here too
    const image = typeof data.image === 'string' ? data.image.replace(/^\.\/src\//, '/') : '';
    if (image && !image.startsWith('/')) {
      throw new Error(`${data.page?.inputPath}: "image" must start with "/" or "./src/", got "${data.image}"`);
    }
    const own = Boolean(image);
    return {
      url: await makeShareImage(own ? image : data.meta.shareImageDefault),
      alt: own ? data.alt || data.title : data.meta.shareImageDefaultAlt
    };
  }
};
