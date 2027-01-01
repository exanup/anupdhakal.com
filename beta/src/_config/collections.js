import {slugifyString} from './filters/slugify.js';

const ownTags = item => (item.data.tags || []).filter(tag => !['posts', 'docs', 'all'].includes(tag));

/** All blog posts as a collection. */
export const getAllPosts = collection => {
  return collection.getFilteredByGlob('./src/posts/**/*.md').reverse();
};

/** All relevant pages as a collection for sitemap.xml */
export const showInSitemap = collection => {
  return collection.getFilteredByGlob('./src/**/*.{md,njk}');
};

/**
 * All tags from all posts as a collection - excluding custom collections.
 * Tags that share a web address, like "Github" and "GitHub", count as one. The first spelling is shown.
 */
export const tagList = collection => {
  const bySlug = new Map();
  collection.getAll().forEach(item => {
    ownTags(item).forEach(tag => {
      const slug = slugifyString(tag);
      if (slug && !bySlug.has(slug)) bySlug.set(slug, tag);
    });
  });
  return Array.from(bySlug.values()).sort();
};

/** The posts that carry a tag, matched by the tag's web address. */
export const withTag = (posts, tag) => {
  const slug = slugifyString(tag);
  return (posts || []).filter(item => ownTags(item).some(own => slugifyString(own) === slug));
};
