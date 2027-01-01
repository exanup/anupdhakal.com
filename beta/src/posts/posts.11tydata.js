// Defaults for every post. A post's own front matter wins over these.
export default {
  layout: 'post',
  tags: 'posts',
  // Posts live at the top level, named after their folder: src/posts/2027/my-post/ becomes /my-post/.
  // The address does not follow the title, so editing a title never moves a post.
  permalink: data => `/${data.page.fileSlug}/index.html`
};
