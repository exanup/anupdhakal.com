export const drafts = eleventyConfig => {
  // Outside `npm start`, a draft is left out before anything is made from it.
  // Without this its page is skipped but its photos are still written to the build.
  eleventyConfig.addPreprocessor('drafts', '*', data => {
    if (data.draft && !process.env.BUILD_DRAFTS) return false;
  });

  // A post needs its own date. Without one, Eleventy uses the file's time, which changes on every deploy.
  eleventyConfig.addPreprocessor('post-date', 'md', function (data) {
    if (/\/posts\//.test(this.inputPath) && !data.date) {
      throw new Error(`${this.inputPath} has no "date" in its front matter`);
    }
  });

  eleventyConfig.addGlobalData('eleventyComputed.permalink', function () {
    return data => {
      // Always skip during non-watch/serve builds
      if (data.draft && !process.env.BUILD_DRAFTS) {
        return false; // Ensure templates that use this handle it correctly
      }
      return data.permalink;
    };
  });

  // When `eleventyExcludeFromCollections` is true, the file is not included in any collections
  eleventyConfig.addGlobalData('eleventyComputed.eleventyExcludeFromCollections', function () {
    return data => {
      // Always exclude from non-watch/serve builds
      if (data.draft && !process.env.BUILD_DRAFTS) {
        return true;
      }

      return data.eleventyExcludeFromCollections ?? false;
    };
  });

  eleventyConfig.on('eleventy.before', ({runMode}) => {
    // Set the environment variable
    if (runMode === 'serve' || runMode === 'watch') {
      process.env.BUILD_DRAFTS = true;
    }
  });
};
